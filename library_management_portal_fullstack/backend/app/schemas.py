from pydantic import BaseModel, Field, field_validator
from typing import Optional
import re


class RegisterRequest(BaseModel):
    name: str = Field(min_length=3, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    phone: str = Field(min_length=10, max_length=10)
    password: str = Field(min_length=8, max_length=72)
    avatar: Optional[str] = None

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value):
            raise ValueError("Enter a valid email address.")
        return value

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, value: str) -> str:
        if not value.isdigit():
            raise ValueError("Phone number must contain exactly 10 digits.")
        return value


class LoginRequest(BaseModel):
    email: str
    password: str


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=3, max_length=100)
    phone: str = Field(min_length=10, max_length=10)
    department: Optional[str] = Field(default=None, max_length=100)
    avatar: Optional[str] = None


class BookCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    author: str = Field(min_length=1, max_length=150)
    category: str = Field(min_length=1, max_length=80)
    isbn: str = Field(min_length=5, max_length=30)
    total_copies: int = Field(ge=1, le=100000)
    description: str = Field(default="", max_length=2000)


class BookUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    author: str = Field(min_length=1, max_length=150)
    category: str = Field(min_length=1, max_length=80)
    isbn: str = Field(min_length=5, max_length=30)
    total_copies: int = Field(ge=1, le=100000)
    description: str = Field(default="", max_length=2000)


class LoanDecision(BaseModel):
    decision: str

    @field_validator("decision")
    @classmethod
    def valid_decision(cls, value: str) -> str:
        if value not in {"approve", "reject"}:
            raise ValueError("Decision must be 'approve' or 'reject'.")
        return value
