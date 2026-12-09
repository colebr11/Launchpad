"""User registration, login, and JWT authentication."""

import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pymongo.errors import DuplicateKeyError, PyMongoError
from starlette.concurrency import run_in_threadpool

from .models import (
    ChangeEmailRequest, ChangePasswordRequest, CurrentPasswordRequest, LoginRequest,
    SignupRequest, TokenResponse, UserResponse,
)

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


def create_access_token(user_id: str, secret: str, lifetime: timedelta, version: int = 0) -> str:
    expiration = datetime.now(timezone.utc) + lifetime

    payload = {
        "sub": user_id,
        "version": version,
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
        str(user["_id"]), request.app.state.jwt_secret, request.app.state.jwt_lifetime,
        user.get("session_version", 0),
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

    if user is None or payload.get("version", 0) != user.get("session_version", 0):
        raise unauthorized

    return user


async def confirm_current_password(account: CurrentPasswordRequest, user: dict) -> dict:
    valid_password = await run_in_threadpool(
        bcrypt.checkpw,
        account.current_password.get_secret_value().encode("utf-8"),
        user["password_hash"].encode("utf-8"),
    )
    if not valid_password:
        raise HTTPException(status_code=403, detail="Current password is incorrect.")
    return {"_id": user["_id"], "password_hash": user["password_hash"]}


@router.put("/account/email", status_code=204)
async def change_email(
    account: ChangeEmailRequest, request: Request, user: dict = Depends(get_current_user),
):
    query = await confirm_current_password(account, user)
    try:
        result = await request.app.state.database.users.update_one(query, {"$set": {"email": str(account.email)}})
    except DuplicateKeyError:
        raise HTTPException(status_code=409, detail="An account with this email already exists.") from None
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Could not confirm the email change.") from None

    if not result.matched_count:
        raise HTTPException(status_code=409, detail="Your account changed. Please sign in again.")
    return Response(status_code=204)


@router.put("/account/password", status_code=204)
async def change_password(
    account: ChangePasswordRequest, request: Request, user: dict = Depends(get_current_user),
):
    query = await confirm_current_password(account, user)
    password_hash = await run_in_threadpool(
        bcrypt.hashpw, account.password.get_secret_value().encode("utf-8"), bcrypt.gensalt()
    )
    try:
        result = await request.app.state.database.users.update_one(
            query, {"$set": {"password_hash": password_hash.decode("utf-8")}, "$inc": {"session_version": 1}}
        )
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Could not confirm the password change.") from None

    if not result.matched_count:
        raise HTTPException(status_code=409, detail="Your account changed. Please sign in again.")
    return Response(status_code=204)


@router.delete("/account", status_code=204)
async def delete_account(
    account: CurrentPasswordRequest, request: Request, user: dict = Depends(get_current_user),
):
    query = await confirm_current_password(account, user)
    database = request.app.state.database

    async def remove_account(session):
        result = await database.users.delete_one(query, session=session)
        if not result.deleted_count:
            raise HTTPException(status_code=409, detail="Your account changed. Please sign in again.")
        await database.applications.delete_many({"user_id": user["_id"]}, session=session)

    try:
        async with database.client.start_session() as session:
            await session.with_transaction(remove_account)
    except PyMongoError:
        raise HTTPException(status_code=503, detail="Could not confirm account deletion.") from None

    return Response(status_code=204)
