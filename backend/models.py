"""Pydantic models for user authentication and job application management."""

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, field_validator


class NewPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    password: SecretStr = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: SecretStr) -> SecretStr:
        password = value.get_secret_value()
        if not password.strip():
            raise ValueError("Password must contain a non-space character.")
        # bcrypt limits bytes, so multibyte characters need a separate check.
        if len(password.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes.")
        return value


class SignupRequest(NewPasswordRequest):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr

    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class CurrentPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    current_password: SecretStr = Field(min_length=1, max_length=72)

    @field_validator("current_password")
    @classmethod
    def validate_current_password(cls, value: SecretStr) -> SecretStr:
        if len(value.get_secret_value().encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes.")
        return value


class ChangeEmailRequest(CurrentPasswordRequest):
    email: EmailStr

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class ChangePasswordRequest(CurrentPasswordRequest, NewPasswordRequest):
    pass


class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    created_at: datetime

class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: SecretStr = Field(min_length=1, max_length=72)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: SecretStr) -> SecretStr:
        if len(value.get_secret_value().encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes.")
        return value

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


ApplicationStatus = Literal[
    "Applied",
    "Initial Interest",
    "Interviewing",
    "Offered",
    "Accepted",
    "Rejected",
    "Withdrawn",
]

# Accept editable fields only. The backend assigns ownership and timestamps.
class ApplicationRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    company: str = Field(min_length=1)
    position: str = Field(min_length=1)
    application_date: date
    status: ApplicationStatus
    notes: str = ""
    logo_url: str = ""

class ApplicationResponse(ApplicationRequest):
    id: str
    status_date: date
    created_at: datetime
