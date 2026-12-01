from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from ..database import db, check_database
from ..dependencies import get_current_user
from ..utils import public_loan

router = APIRouter(prefix="/api/loans", tags=["Borrowing and Returns"])
ACTIVE_STATUSES = ["pending", "borrowed", "return_requested"]


def notify(user_id: ObjectId, title: str, message: str, kind: str = "info") -> None:
    db.notifications.insert_one({
        "user_id": user_id,
        "title": title,
        "message": message,
        "kind": kind,
        "read": False,
        "created_at": datetime.now(timezone.utc),
    })


@router.post("/borrow/{book_id}", status_code=201)
def request_borrow(book_id: str, user: dict = Depends(get_current_user)):
    check_database()
    if not ObjectId.is_valid(book_id):
        raise HTTPException(status_code=400, detail="Invalid book ID.")
    book_oid = ObjectId(book_id)
    book = db.books.find_one({"_id": book_oid})
    if not book:
        raise HTTPException(status_code=404, detail="Book not found.")
    if book.get("available_copies", 0) < 1:
        raise HTTPException(status_code=409, detail="This book is currently unavailable.")
    duplicate = db.loans.find_one({"user_id": user["_id"], "book_id": book_oid, "status": {"$in": ACTIVE_STATUSES}})
    if duplicate:
        raise HTTPException(status_code=409, detail="You already have a pending request or active loan for this book.")
    current_count = db.loans.count_documents({"user_id": user["_id"], "status": {"$in": ["borrowed", "return_requested"]}})
    if current_count >= 5:
        raise HTTPException(status_code=409, detail="Your borrowing limit of 5 active books has been reached.")
    now = datetime.now(timezone.utc)
    loan = {
        "user_id": user["_id"], "book_id": book_oid, "status": "pending",
        "requested_at": now, "approved_at": None, "borrowed_at": None,
        "due_at": None, "return_requested_at": None, "returned_at": None, "fine": 0,
    }
    result = db.loans.insert_one(loan)
    loan["_id"] = result.inserted_id
    notify(user["_id"], "Borrow request submitted", f'Your request for "{book["title"]}" has been sent to the librarian.', "info")
    return public_loan(loan, user=user, book=book)


@router.get("/mine")
def my_loans(user: dict = Depends(get_current_user)):
    check_database()
    loans = []
    for loan in db.loans.find({"user_id": user["_id"]}).sort("requested_at", -1):
        book = db.books.find_one({"_id": loan["book_id"]})
        loans.append(public_loan(loan, book=book))
    return loans


@router.post("/{loan_id}/return-request")
def request_return(loan_id: str, user: dict = Depends(get_current_user)):
    check_database()
    if not ObjectId.is_valid(loan_id):
        raise HTTPException(status_code=400, detail="Invalid loan ID.")
    loan = db.loans.find_one({"_id": ObjectId(loan_id), "user_id": user["_id"]})
    if not loan:
        raise HTTPException(status_code=404, detail="Borrowed book record not found.")
    if loan.get("status") != "borrowed":
        raise HTTPException(status_code=409, detail="Only an approved borrowed book can be returned.")
    now = datetime.now(timezone.utc)
    db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": "return_requested", "return_requested_at": now}})
    book = db.books.find_one({"_id": loan["book_id"]})
    notify(user["_id"], "Return request submitted", f'Your return request for "{book.get("title", "the book")}" has been sent to the librarian.', "warning")
    loan["status"] = "return_requested"
    loan["return_requested_at"] = now
    return public_loan(loan, book=book)
