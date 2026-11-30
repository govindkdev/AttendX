"""
AttendX Secure Administrator Provisioning CLI.
Enterprise provisioning utility for Super Admin and Institute Admin accounts.
Never logs or exposes plain-text passwords.
"""

import sys
import os
import argparse
import getpass
from pathlib import Path
from datetime import datetime, timezone

# Ensure backend root is in sys.path
BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

import asyncio
from sqlalchemy import select
from app.db.session import AsyncSessionLocal
from app.models.entities import User, UserRole, Institution
from app.core.security import hash_password, verify_password


async def provision_user(
    role: str,
    email: str,
    user_code: str,
    full_name: str,
    password: str,
    institution_id: int = None,
    must_change_password: bool = False
):
    role_enum = UserRole(role.upper())
    now = datetime.now(timezone.utc)
    hashed = hash_password(password)

    async with AsyncSessionLocal() as session:
        # Check if user already exists
        stmt = select(User).where((User.email == email.lower()) | (User.user_code == user_code.upper()))
        existing = (await session.execute(stmt)).scalars().first()

        if existing:
            existing.full_name = full_name
            existing.role = role_enum
            existing.hashed_password = hashed
            existing.is_active = True
            existing.must_change_password = must_change_password
            existing.updated_at = now
            if institution_id is not None:
                existing.institution_id = institution_id
            await session.commit()
            print(f"[SUCCESS] Updated existing account: {existing.user_code} ({existing.email}) -> Role: {role_enum.value}")
            return existing
        else:
            new_user = User(
                user_code=user_code.upper(),
                email=email.lower(),
                full_name=full_name,
                hashed_password=hashed,
                role=role_enum,
                is_active=True,
                must_change_password=must_change_password,
                institution_id=institution_id,
                created_at=now,
                updated_at=now
            )
            session.add(new_user)
            await session.commit()
            print(f"[SUCCESS] Provisioned new account: {new_user.user_code} ({new_user.email}) -> Role: {role_enum.value}")
            return new_user


def main():
    parser = argparse.ArgumentParser(description="AttendX Secure User Provisioning CLI")
    parser.add_argument("--role", choices=["SUPER_ADMIN", "ADMIN", "TEACHER", "STUDENT"], default="SUPER_ADMIN", help="User role to provision")
    parser.add_argument("--email", required=False, help="User email address")
    parser.add_argument("--code", required=False, help="Unique user code (e.g. SUP-001, ADM-001)")
    parser.add_argument("--name", required=False, help="Full name")
    parser.add_argument("--password", required=False, help="Password (omit to enter interactively or read from env)")
    parser.add_argument("--inst", type=int, default=None, help="Institution ID (required for Admin/Teacher/Student)")
    parser.add_argument("--must-change-pwd", action="store_true", help="Force password change on first login")

    args = parser.parse_args()

    role = args.role.upper()
    email = args.email or os.getenv("PROVISION_EMAIL") or ("superadmin@attendx.com" if role == "SUPER_ADMIN" else "admin@gcrg.edu.in")
    code = args.code or os.getenv("PROVISION_CODE") or ("SUP-001" if role == "SUPER_ADMIN" else "ADM-001")
    name = args.name or os.getenv("PROVISION_NAME") or ("Platform Super Administrator" if role == "SUPER_ADMIN" else "Campus Administrator")
    inst_id = args.inst or (1 if role != "SUPER_ADMIN" else None)

    password = args.password or os.getenv("SUPERADMIN_PASSWORD") or os.getenv("INITIAL_ADMIN_PASSWORD")
    if not password:
        if sys.stdin.isatty():
            password = getpass.getpass(f"Enter secure password for {email} ({role}): ")
            confirm = getpass.getpass("Confirm password: ")
            if password != confirm:
                print("[ERROR] Passwords do not match. Aborting.")
                sys.exit(1)
        else:
            print("[ERROR] No password provided. Use --password or set SUPERADMIN_PASSWORD environment variable.")
            sys.exit(1)

    if len(password) < 8:
        print("[ERROR] Password must be at least 8 characters long.")
        sys.exit(1)

    asyncio.run(provision_user(
        role=role,
        email=email,
        user_code=code,
        full_name=name,
        password=password,
        institution_id=inst_id,
        must_change_password=args.must_change_pwd
    ))


if __name__ == "__main__":
    main()
