"""Initialize the database and optionally create an administrator account.

Run from the backend directory: python -m app.seed
Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running this command.
"""
from datetime import datetime, timezone
from pymongo.errors import DuplicateKeyError
from .database import db, initialize_database
from .config import ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME
from .security import hash_password


def main() -> None:
    initialize_database()
    if ADMIN_EMAIL and ADMIN_PASSWORD:
        existing = db.users.find_one({"email": ADMIN_EMAIL})
        if not existing:
            now = datetime.now(timezone.utc)
            db.users.insert_one({
                "name": ADMIN_NAME,
                "email": ADMIN_EMAIL,
                "phone": "0000000000",
                "password_hash": hash_password(ADMIN_PASSWORD),
                "role": "admin",
                "library_card_id": "ADMIN-001",
                "department": "Library Administration",
                "avatar": None,
                "created_at": now,
                "last_login": None,
                "active": True,
            })
            print(f"Administrator account created: {ADMIN_EMAIL}")
        else:
            print(f"An account already exists for {ADMIN_EMAIL}; no administrator was added.")
    else:
        print("Books initialized. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create an administrator.")


if __name__ == "__main__":
    main()
