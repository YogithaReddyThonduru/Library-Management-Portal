import os
from pathlib import Path
from dotenv import load_dotenv

# Load the backend-local .env file when running from any working directory.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "digital_library_portal")
JWT_SECRET = os.getenv("JWT_SECRET", "change-this-secret-before-deployment")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "720"))
FINE_PER_DAY = int(os.getenv("FINE_PER_DAY", "10"))
MAX_AVATAR_CHARS = int(os.getenv("MAX_AVATAR_CHARS", "1500000"))
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
ADMIN_NAME = os.getenv("ADMIN_NAME", "Library Administrator")
