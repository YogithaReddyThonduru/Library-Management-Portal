from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId
from pymongo import ReturnDocument
from ..database import db, check_database
from ..dependencies import require_admin
from ..schemas import LoanDecision
from ..config import FINE_PER_DAY
from ..utils import public_user, public_loan
from .loans import notify

router = APIRouter(prefix="/api/admin", tags=["Administrator"])


@router.get("/dashboard")
def dashboard(admin: dict = Depends(require_admin)):
    check_database()
    return {
        "total_users": db.users.count_documents({"role": "user", "active": {"$ne": False}}),
        "total_books": sum(int(book.get("total_copies", 0)) for book in db.books.find({}, {"total_copies": 1})),
        "books_issued": db.loans.count_documents({"status": {"$in": ["borrowed", "return_requested"]}}),
        "pending_requests": db.loans.count_documents({"status": "pending"}),
        "pending_returns": db.loans.count_documents({"status": "return_requested"}),
    }


@router.get("/loans")
def list_admin_loans(kind: str = Query(default="all"), admin: dict = Depends(require_admin)):
    check_database()
    status_map = {
        "borrow": ["pending"],
        "return": ["return_requested"],
        "history": ["borrowed", "returned", "rejected"],
        "all": ["pending", "borrowed", "return_requested", "returned", "rejected"],
    }
    if kind not in status_map:
        raise HTTPException(status_code=400, detail="Unknown loan list type.")
    items = []
    for loan in db.loans.find({"status": {"$in": status_map[kind]}}).sort("requested_at", -1).limit(300):
        user = db.users.find_one({"_id": loan["user_id"]})
        book = db.books.find_one({"_id": loan["book_id"]})
        items.append(public_loan(loan, user=user, book=book))
    return items


@router.patch("/loans/{loan_id}")
def decide_loan(loan_id: str, payload: LoanDecision, admin: dict = Depends(require_admin)):
    check_database()
    if not ObjectId.is_valid(loan_id):
        raise HTTPException(status_code=400, detail="Invalid loan ID.")
    loan = db.loans.find_one({"_id": ObjectId(loan_id)})
    if not loan:
        raise HTTPException(status_code=404, detail="Loan request not found.")
    book = db.books.find_one({"_id": loan["book_id"]})
    if not book:
        raise HTTPException(status_code=404, detail="The associated book no longer exists.")
    now = datetime.now(timezone.utc)
    decision = payload.decision

    if loan["status"] == "pending":
        if decision == "approve":
            book = db.books.find_one_and_update(
                {"_id": book["_id"], "available_copies": {"$gt": 0}},
                {"$inc": {"available_copies": -1}, "$set": {"updated_at": now}},
                return_document=ReturnDocument.AFTER,
            )
            if not book:
                raise HTTPException(status_code=409, detail="No copies are currently available to approve this request.")
            due_at = now + timedelta(days=14)
            db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": "borrowed", "approved_at": now, "borrowed_at": now, "due_at": due_at}})
            notify(loan["user_id"], "Borrow request approved", f'Your request for "{book["title"]}" was approved. Please collect it from the library. Due date: {due_at.strftime("%d %b %Y")}.', "success")
            message = "Borrow request approved. The book is now marked as issued."
        else:
            db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": "rejected", "rejected_at": now}})
            notify(loan["user_id"], "Borrow request rejected", f'Your request for "{book["title"]}" was rejected by the librarian.', "danger")
            message = "Borrow request rejected."

    elif loan["status"] == "return_requested":
        if decision == "approve":
            due_at = loan.get("due_at")
            if due_at and due_at.tzinfo is None:
                due_at = due_at.replace(tzinfo=timezone.utc)
            overdue_days = max(0, (now.date() - due_at.date()).days) if due_at else 0
            fine = overdue_days * FINE_PER_DAY
            db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": "returned", "returned_at": now, "fine": fine}})
            db.books.update_one({"_id": book["_id"]}, {"$inc": {"available_copies": 1}, "$set": {"updated_at": now}})
            notify(loan["user_id"], "Return approved", f'Your return for "{book["title"]}" has been approved. Fine recorded: ₹{fine}.', "success")
            message = f"Return approved. Fine recorded: ₹{fine}."
        else:
            db.loans.update_one({"_id": loan["_id"]}, {"$set": {"status": "borrowed", "return_rejected_at": now}})
            notify(loan["user_id"], "Return request not approved", f'Your return request for "{book["title"]}" was not approved. Please contact the librarian.', "warning")
            message = "Return request rejected; the loan remains active."
    else:
        raise HTTPException(status_code=409, detail=f"This request is already {loan.get('status')}.")

    return {"message": message}


@router.get("/users/{user_id}")
def get_user_profile(user_id: str, admin: dict = Depends(require_admin)):
    check_database()
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID.")
    user = db.users.find_one({"_id": ObjectId(user_id), "role": "user"})
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    loans = list(db.loans.find({"user_id": user["_id"]}).sort("requested_at", -1))
    active = sum(1 for loan in loans if loan.get("status") in ["borrowed", "return_requested"])
    total = sum(1 for loan in loans if loan.get("status") in ["borrowed", "return_requested", "returned"])
    fine = sum(int(loan.get("fine", 0)) for loan in loans)
    last_book = None
    for loan in loans:
        if loan.get("borrowed_at"):
            last_book = db.books.find_one({"_id": loan["book_id"]})
            if last_book:
                last_book = last_book.get("title")
            break
    activities = []
    for loan in loans[:8]:
        book = db.books.find_one({"_id": loan["book_id"]})
        activities.append({"book_title": book.get("title", "Deleted book") if book else "Deleted book", "status": loan.get("status"), "date": loan.get("requested_at")})
    return {
        "user": public_user(user), "total_borrowed": total, "currently_borrowed": active,
        "borrow_limit_left": max(0, 5 - active), "pending_fine": fine,
        "last_borrowed_book": last_book or "—", "activities": activities,
    }
