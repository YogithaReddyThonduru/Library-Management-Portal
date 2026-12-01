from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from pymongo.errors import DuplicateKeyError, PyMongoError
from ..database import db, check_database
from ..dependencies import get_current_user
from ..schemas import RegisterRequest, LoginRequest, ProfileUpdate
from ..security import hash_password, verify_password, create_access_token
from ..utils import public_user
from ..config import MAX_AVATAR_CHARS

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def check_avatar(avatar: str | None) -> None:
    if avatar and (len(avatar) > MAX_AVATAR_CHARS or not avatar.startswith("data:image/")):
        raise HTTPException(status_code=400, detail="Profile image must be a valid image smaller than approximately 1 MB.")


@router.post("/register", status_code=201)
def register(payload: RegisterRequest):
    check_database()
    check_avatar(payload.avatar)
    now = datetime.now(timezone.utc)
    user = {
        "name": payload.name.strip(),
        "email": payload.email,
        "phone": payload.phone,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "library_card_id": f"LIB{int(now.timestamp()) % 10000000:07d}",
        "department": "Not specified",
        "avatar": payload.avatar,
        "created_at": now,
        "active": True,
        "last_login": now,
    }
    try:
        inserted = db.users.insert_one(user)
    except DuplicateKeyError as exc:
        raise HTTPException(status_code=409, detail="An account with this email already exists.") from exc
    user["_id"] = inserted.inserted_id
    token = create_access_token(str(inserted.inserted_id), "user")
    return {"access_token": token, "token_type": "bearer", "user": public_user(user)}


@router.post("/login")
def login(payload: LoginRequest):
    check_database()
    email = payload.email.strip().lower()
    user = db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if not user.get("active", True):
        raise HTTPException(status_code=403, detail="This account has been disabled. Contact the library administrator.")
    now = datetime.now(timezone.utc)
    db.users.update_one({"_id": user["_id"]}, {"$set": {"last_login": now}})
    user["last_login"] = now
    token = create_access_token(str(user["_id"]), user.get("role", "user"))
    return {"access_token": token, "token_type": "bearer", "user": public_user(user)}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return public_user(user)


@router.put("/me")
def update_me(payload: ProfileUpdate, user: dict = Depends(get_current_user)):
    check_avatar(payload.avatar)
    if not payload.phone.isdigit() or len(payload.phone) != 10:
        raise HTTPException(status_code=422, detail="Phone number must contain exactly 10 digits.")
    changes = {
        "name": payload.name.strip(),
        "phone": payload.phone,
        "department": (payload.department or "Not specified").strip(),
    }
    if payload.avatar is not None:
        changes["avatar"] = payload.avatar
    db.users.update_one({"_id": user["_id"]}, {"$set": changes})
    updated = db.users.find_one({"_id": user["_id"]})
    return public_user(updated)
