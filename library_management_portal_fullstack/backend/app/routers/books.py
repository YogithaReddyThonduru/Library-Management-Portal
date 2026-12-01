from datetime import datetime, timezone
import re
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from pymongo.errors import DuplicateKeyError
from ..database import db, check_database
from ..dependencies import get_current_user, require_admin
from ..schemas import BookCreate, BookUpdate
from ..utils import public_book

router = APIRouter(prefix="/api/books", tags=["Books"])


@router.get("")
def list_books(q: str = Query(default="", max_length=100), category: str = Query(default="", max_length=80), user: dict = Depends(get_current_user)):
    check_database()
    query = {}
    if category and category.lower() != "all categories":
        query["category"] = {"$regex": f"^{re.escape(category)}$", "$options": "i"}
    if q.strip():
        term = re.escape(q.strip())
        query["$or"] = [
            {"title": {"$regex": term, "$options": "i"}},
            {"author": {"$regex": term, "$options": "i"}},
            {"category": {"$regex": term, "$options": "i"}},
            {"isbn": {"$regex": term, "$options": "i"}},
        ]
    return [public_book(book) for book in db.books.find(query).sort("title", 1)]


@router.post("", status_code=201)
def create_book(payload: BookCreate, admin: dict = Depends(require_admin)):
    check_database()
    now = datetime.now(timezone.utc)
    document = {**payload.model_dump(), "available_copies": payload.total_copies, "created_at": now, "updated_at": now}
    try:
        result = db.books.insert_one(document)
    except DuplicateKeyError as exc:
        raise HTTPException(status_code=409, detail="A book with this ISBN already exists.") from exc
    document["_id"] = result.inserted_id
    return public_book(document)


@router.put("/{book_id}")
def update_book(book_id: str, payload: BookUpdate, admin: dict = Depends(require_admin)):
    check_database()
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID.")
    book = db.books.find_one({"_id": ObjectId(book_id)})
    if not book:
        raise HTTPException(status_code=404, detail="Book not found.")
    issued = book["total_copies"] - book["available_copies"]
    if payload.total_copies < issued:
        raise HTTPException(status_code=400, detail=f"Total copies cannot be less than the {issued} copies currently issued.")
    changes = payload.model_dump()
    changes["available_copies"] = payload.total_copies - issued
    changes["updated_at"] = datetime.now(timezone.utc)
    try:
        db.books.update_one({"_id": book["_id"]}, {"$set": changes})
    except DuplicateKeyError as exc:
        raise HTTPException(status_code=409, detail="A book with this ISBN already exists.") from exc
    return public_book(db.books.find_one({"_id": book["_id"]}))


@router.delete("/{book_id}")
def delete_book(book_id: str, admin: dict = Depends(require_admin)):
    check_database()
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID.")
    oid = ObjectId(book_id)
    if not db.books.find_one({"_id": oid}):
        raise HTTPException(status_code=404, detail="Book not found.")
    active = db.loans.count_documents({"book_id": oid, "status": {"$in": ["pending", "borrowed", "return_requested"]}})
    if active:
        raise HTTPException(status_code=409, detail="This book has pending requests or active loans. Resolve them before deleting it.")
    db.books.delete_one({"_id": oid})
    db.wishlist.delete_many({"book_id": oid})
    return {"message": "Book deleted successfully."}
