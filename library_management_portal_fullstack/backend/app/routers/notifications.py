from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from ..database import db, check_database
from ..dependencies import get_current_user
from ..utils import to_json

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("")
def list_notifications(user: dict = Depends(get_current_user)):
    check_database()
    items = []
    for item in db.notifications.find({"user_id": user["_id"]}).sort("created_at", -1).limit(100):
        items.append({
            "id": str(item["_id"]), "title": item.get("title", "Notification"),
            "message": item.get("message", ""), "kind": item.get("kind", "info"),
            "read": item.get("read", False), "created_at": to_json(item.get("created_at")),
        })
    return items


@router.patch("/{notification_id}/read")
def mark_read(notification_id: str, user: dict = Depends(get_current_user)):
    check_database()
    if not ObjectId.is_valid(notification_id):
        raise HTTPException(status_code=400, detail="Invalid notification ID.")
    result = db.notifications.update_one({"_id": ObjectId(notification_id), "user_id": user["_id"]}, {"$set": {"read": True}})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return {"message": "Notification marked as read."}


@router.delete("")
def clear_notifications(user: dict = Depends(get_current_user)):
    check_database()
    db.notifications.delete_many({"user_id": user["_id"]})
    return {"message": "Notifications cleared."}
