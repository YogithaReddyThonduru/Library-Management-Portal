from bson import ObjectId
from datetime import datetime
from typing import Any


def to_json(value: Any) -> Any:
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, list):
        return [to_json(item) for item in value]
    if isinstance(value, dict):
        return {key: to_json(item) for key, item in value.items() if key != "password_hash"}
    return value


def public_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "phone": user.get("phone", ""),
        "role": user.get("role", "user"),
        "library_card_id": user.get("library_card_id", ""),
        "department": user.get("department", "Not specified"),
        "avatar": user.get("avatar"),
        "created_at": to_json(user.get("created_at")),
        "last_login": to_json(user.get("last_login")),
        "active": user.get("active", True),
    }


def public_book(book: dict) -> dict:
    return {
        "id": str(book["_id"]),
        "title": book.get("title", ""),
        "author": book.get("author", ""),
        "category": book.get("category", ""),
        "isbn": book.get("isbn", ""),
        "total_copies": int(book.get("total_copies", 0)),
        "available_copies": int(book.get("available_copies", 0)),
        "description": book.get("description", ""),
    }


def public_loan(loan: dict, user: dict | None = None, book: dict | None = None) -> dict:
    result = {
        "id": str(loan["_id"]),
        "user_id": str(loan["user_id"]),
        "book_id": str(loan["book_id"]),
        "status": loan.get("status", "pending"),
        "requested_at": to_json(loan.get("requested_at")),
        "approved_at": to_json(loan.get("approved_at")),
        "borrowed_at": to_json(loan.get("borrowed_at")),
        "due_at": to_json(loan.get("due_at")),
        "return_requested_at": to_json(loan.get("return_requested_at")),
        "returned_at": to_json(loan.get("returned_at")),
        "fine": int(loan.get("fine", 0)),
    }
    if user:
        result["user"] = {"id": str(user["_id"]), "name": user.get("name", ""), "email": user.get("email", "")}
    if book:
        result["book"] = public_book(book)
    return result
