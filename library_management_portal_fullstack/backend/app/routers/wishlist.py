from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from pymongo.errors import DuplicateKeyError
from ..database import db, check_database
from ..dependencies import get_current_user
from ..utils import public_book

router = APIRouter(prefix="/api/wishlist", tags=["Wishlist"])


@router.get("")
def list_wishlist(user: dict = Depends(get_current_user)):
    check_database()
    result = []
    for item in db.wishlist.find({"user_id": user["_id"]}).sort("added_at", -1):
        book = db.books.find_one({"_id": item["book_id"]})
        if book:
            result.append(public_book(book))
    return result


@router.post("/{book_id}", status_code=201)
def add_to_wishlist(book_id: str, user: dict = Depends(get_current_user)):
    check_database()
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID.")
    oid = ObjectId(book_id)
    book = db.books.find_one({"_id": oid})
    if not book:
        raise HTTPException(status_code=404, detail="Book not found.")
    try:
        db.wishlist.insert_one({"user_id": user["_id"], "book_id": oid, "added_at": datetime.now(timezone.utc)})
    except DuplicateKeyError:
        pass
    return {"message": "Book added to wishlist.", "book": public_book(book)}


@router.delete("/{book_id}")
def remove_from_wishlist(book_id: str, user: dict = Depends(get_current_user)):
    check_database()
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID.")
    result = db.wishlist.delete_one({"user_id": user["_id"], "book_id": ObjectId(book_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Book was not in your wishlist.")
    return {"message": "Book removed from wishlist."}
