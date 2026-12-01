from datetime import datetime, timezone
import logging
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import PyMongoError
from .config import MONGO_URI, DB_NAME

logger = logging.getLogger(__name__)
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=4000, connectTimeoutMS=4000)
db = client[DB_NAME]

SAMPLE_BOOKS = [
    {"title": "Python Programming", "author": "Guido Van Rossum", "category": "Programming", "isbn": "978-0135159941", "total_copies": 20, "available_copies": 20, "description": "A practical introduction to Python programming."},
    {"title": "Database Systems", "author": "Ramez Elmasri", "category": "DBMS", "isbn": "978-0133970777", "total_copies": 15, "available_copies": 15, "description": "Database concepts, design and implementation."},
    {"title": "Clean Code", "author": "Robert C. Martin", "category": "Software Engineering", "isbn": "978-0132350884", "total_copies": 18, "available_copies": 18, "description": "A handbook of agile software craftsmanship."},
    {"title": "Introduction to Algorithms", "author": "Thomas H. Cormen", "category": "Algorithms", "isbn": "978-0262046305", "total_copies": 10, "available_copies": 10, "description": "A comprehensive introduction to algorithms."},
    {"title": "Artificial Intelligence", "author": "Stuart Russell", "category": "Artificial Intelligence", "isbn": "978-0134610993", "total_copies": 12, "available_copies": 12, "description": "Foundations and methods of artificial intelligence."},
    {"title": "Operating System Concepts", "author": "Abraham Silberschatz", "category": "Operating Systems", "isbn": "978-1119800361", "total_copies": 10, "available_copies": 10, "description": "Core principles of modern operating systems."},
    {"title": "Computer Networks", "author": "Andrew S. Tanenbaum", "category": "Networking", "isbn": "978-0132126953", "total_copies": 10, "available_copies": 10, "description": "An introduction to computer networking."},
    {"title": "Atomic Habits", "author": "James Clear", "category": "Self Help", "isbn": "978-1847941831", "total_copies": 12, "available_copies": 12, "description": "A guide to building effective habits."},
    {"title": "The Alchemist", "author": "Paulo Coelho", "category": "Fiction", "isbn": "978-0062315007", "total_copies": 8, "available_copies": 8, "description": "A philosophical novel about following a dream."},
]


def initialize_database() -> None:
    """Create indexes and add starter books only when the catalogue is empty."""
    try:
        client.admin.command("ping")
        db.users.create_index([("email", ASCENDING)], unique=True)
        db.books.create_index([("isbn", ASCENDING)], unique=True, sparse=True)
        db.loans.create_index([("user_id", ASCENDING), ("requested_at", DESCENDING)])
        db.wishlist.create_index([("user_id", ASCENDING), ("book_id", ASCENDING)], unique=True)
        db.notifications.create_index([("user_id", ASCENDING), ("created_at", DESCENDING)])
        if db.books.count_documents({}) == 0:
            now = datetime.now(timezone.utc)
            db.books.insert_many([{**book, "created_at": now, "updated_at": now} for book in SAMPLE_BOOKS])
            logger.info("Inserted %s starter books.", len(SAMPLE_BOOKS))
        logger.info("Connected to MongoDB database '%s'.", DB_NAME)
    except PyMongoError as exc:
        # The server still starts so its API docs/static pages can be opened.
        # API requests that use MongoDB will return a clear service error.
        logger.warning("MongoDB is not available at startup: %s", exc)


def check_database() -> None:
    try:
        client.admin.command("ping")
    except PyMongoError as exc:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="MongoDB is unavailable. Start MongoDB or check MONGO_URI in backend/.env.") from exc
