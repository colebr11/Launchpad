"""User registration, login, and JWT authentication."""

import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.errors import DuplicateKeyError, PyMongoError
from starlette.concurrency import run_in_threadpool

from .models import LoginRequest, SignupRequest, TokenResponse, UserResponse

router = APIRouter(tags=["Authentication"])

security = HTTPBearer(auto_error=False)
JWT_ALGORITHM = "HS256"


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def signup(account: SignupRequest, request: Request) -> UserResponse:
    # Password hashing is CPU-intensive; keep it off the async request loop.
    password_hash = await run_in_threadpool(
        bcrypt.hashpw, account.password.get_secret_value().encode("utf-8"), bcrypt.gensalt()
    )
    user = {
        "name": account.name,
        "email": str(account.email),
        "password_hash": password_hash.decode("utf-8"),
        "created_at": datetime.now(timezone.utc),
    }
    try:
        result = await request.app.state.database.users.insert_one(user)
    except DuplicateKeyError:
        # The unique index also prevents duplicates from simultaneous requests.
        raise HTTPException(status_code=409, detail="An account with this email already exists.") from None
    except PyMongoError:
        raise HTTPException(
            status_code=503, detail="Unable to confirm account creation. Please try again later."
        ) from None

    return UserResponse(
        id=str(result.inserted_id),
        name=user["name"],
        email=user["email"],
        created_at=user["created_at"],
    )

# Validate signing settings at startup before accepting requests.
def load_jwt_settings() -> tuple[str, timedelta]:
    secret = os.getenv("JWT_SECRET", "")
    if len(secret.strip().encode("utf-8")) < 32:
        raise RuntimeError("JWT_SECRET must contain at least 32 bytes.")

    try:
        minutes = int(os.getenv("JWT_EXPIRE_MINUTES", "10080"))
        if minutes <= 0:
            raise ValueError
        lifetime = timedelta(minutes=minutes)
        datetime.now(timezone.utc) + lifetime
    except (ValueError, OverflowError):
        raise RuntimeError("JWT_EXPIRE_MINUTES must be a valid positive integer.") from None

    return secret, lifetime


def create_access_token(user_id: str, secret: str, lifetime: timedelta) -> str:
    expiration = datetime.now(timezone.utc) + lifetime

    payload = {
        "sub": user_id,
        "exp": expiration,
    }

    return jwt.encode(
        payload,
        secret,
        algorithm=JWT_ALGORITHM,
    )

# Verify the password before issuing a bearer token.
@router.post("/login", response_model=TokenResponse)
async def login(account: LoginRequest, request: Request) -> TokenResponse:
    try:
        user = await request.app.state.database.users.find_one(
            {"email": str(account.email)}
        )
    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to log in. Please try again later.",
        ) from None

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    valid_password = await run_in_threadpool(
        bcrypt.checkpw,
        account.password.get_secret_value().encode("utf-8"),
        user["password_hash"].encode("utf-8"),
    )

    if not valid_password:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    token = create_access_token(
        str(user["_id"]), request.app.state.jwt_secret, request.app.state.jwt_lifetime
    )

    return TokenResponse(access_token=token)

# Require a valid token tied to an existing account.
async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
):
    unauthorized = HTTPException(
        status_code=401,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is None:
        raise unauthorized

    try:
        payload = jwt.decode(
            credentials.credentials,
            request.app.state.jwt_secret,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["sub", "exp"]},
        )

        user_id = payload["sub"]

        if not ObjectId.is_valid(user_id):
            raise unauthorized

    except jwt.InvalidTokenError:
        raise unauthorized from None

    try:
        user = await request.app.state.database.users.find_one(
            {"_id": ObjectId(user_id)}
        )
    except PyMongoError:
        raise HTTPException(
            status_code=503,
            detail="Unable to verify authentication.",
        ) from None

    if user is None:
        raise unauthorized

    return user