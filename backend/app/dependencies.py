from __future__ import annotations

from datetime import datetime

from fastapi import Depends, Header, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.time import utc_now
from app.core.security import decode_token
from app.db import get_db
from app.models import Branch, Role, User, UserCompanyRole, UserSession


def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing access token")
    try:
        payload = decode_token(authorization.removeprefix("Bearer "))
    except Exception as exc:
        raise HTTPException(401, "Invalid or expired access token") from exc
    session = db.scalar(
        select(UserSession).where(
            UserSession.id == str(payload.get("sid")),
            UserSession.user_id == int(payload["sub"]),
        )
    )
    if not session or session.revoked_at is not None or session.expires_at < utc_now():
        raise HTTPException(401, "Session is expired or revoked")
    user = db.scalar(
        select(User)
        .options(selectinload(User.memberships).selectinload(UserCompanyRole.role))
        .where(User.id == int(payload["sub"]), User.active.is_(True))
    )
    if not user or int(payload.get("ver", 0)) != user.token_version or session.token_version != user.token_version:
        raise HTTPException(401, "Session is no longer valid")
    session.last_seen_at = utc_now()
    db.commit()
    return user


def company_permissions(db: Session, user: User, company_id: int) -> set[str]:
    memberships = db.scalars(
        select(UserCompanyRole)
        .options(selectinload(UserCompanyRole.role).selectinload(Role.permissions))
        .where(UserCompanyRole.user_id == user.id, UserCompanyRole.company_id == company_id)
    ).all()
    permissions: set[str] = set()
    for membership in memberships:
        permissions.update(permission.code for permission in membership.role.permissions)
    return permissions


def ensure_company_access(db: Session, user: User, company_id: int) -> set[str]:
    permissions = company_permissions(db, user, company_id)
    if not permissions:
        raise HTTPException(403, "Company access denied")
    return permissions


def ensure_permission(db: Session, user: User, company_id: int, permission: str) -> set[str]:
    permissions = ensure_company_access(db, user, company_id)
    if "*" not in permissions and permission not in permissions:
        raise HTTPException(403, f"Missing permission: {permission}")
    return permissions


def allowed_branch_ids(db: Session, user: User, company_id: int) -> set[int]:
    memberships = db.scalars(
        select(UserCompanyRole)
        .options(selectinload(UserCompanyRole.branches))
        .where(UserCompanyRole.user_id == user.id, UserCompanyRole.company_id == company_id)
    ).all()
    if not memberships:
        raise HTTPException(403, "Company access denied")
    if any((membership.branch_scope or "ALL").upper() == "ALL" for membership in memberships):
        return set(db.scalars(select(Branch.id).where(Branch.company_id == company_id)).all())
    branch_ids: set[int] = set()
    for membership in memberships:
        branch_ids.update(branch.id for branch in membership.branches)
    return branch_ids


def ensure_branch_access(db: Session, user: User, company_id: int, branch_id: int) -> None:
    branch = db.get(Branch, branch_id)
    if not branch or branch.company_id != company_id:
        raise HTTPException(422, "Branch does not belong to company")
    if branch_id not in allowed_branch_ids(db, user, company_id):
        raise HTTPException(403, "Branch access denied")
