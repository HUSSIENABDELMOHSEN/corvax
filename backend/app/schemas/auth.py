from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    otp: str | None = Field(default=None, min_length=6, max_length=6)


class UserOut(BaseModel):
    id: int
    name_ar: str
    name_en: str
    email: EmailStr
    role: str
    allowed_company_ids: list[int]
    permissions_by_company: dict[int, list[str]] = {}
    branch_scope_by_company: dict[int, dict] = {}
    mfa_enabled: bool = False
    require_password_change: bool = False


class LoginOut(BaseModel):
    access_token: str
    access_expires_at: datetime
    refresh_expires_at: datetime
    token_type: str = "bearer"
    user: UserOut



class RefreshTokenOut(BaseModel):
    access_token: str
    access_expires_at: datetime
    refresh_expires_at: datetime
    token_type: str = "bearer"


class CompanyContextIn(BaseModel):
    company_id: int


class MfaVerifyIn(BaseModel):
    code: str = Field(min_length=6, max_length=6)


class PasswordChangeIn(BaseModel):
    current_password: str
    new_password: str
