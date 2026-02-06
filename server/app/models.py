from typing import Optional, List
from datetime import datetime
from enum import Enum
from sqlmodel import SQLModel, Field, Relationship

# --- ENUMS ---
class UserRole(str, Enum):
    ANALYST = "analyst"  
    AUDITOR = "auditor" 

class TransactionStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    DENIED = "denied"

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

# --- DATABASE MODELS ---

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    role: UserRole = Field(default=UserRole.ANALYST)
    is_active: bool = Field(default=True)
    
    transactions: List["Transaction"] = Relationship(back_populates="owner", sa_relationship_kwargs={"cascade": "all, delete"})

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    ticker: str = Field(index=True)  
    amount: float 
    transaction_type: str 
    justification: str 
    
    # Auto-calculated fields
    risk_score: RiskLevel = Field(default=RiskLevel.LOW)
    status: TransactionStatus = Field(default=TransactionStatus.PENDING)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Foreign Key
    user_id: int = Field(foreign_key="user.id")
    owner: Optional[User] = Relationship(back_populates="transactions")

# --- PYDANTIC SCHEMAS (Request/Response Models) ---

# 1. Auth Schemas
class UserCreate(SQLModel):
    email: str
    password: str
    role: UserRole = UserRole.ANALYST

class UserRead(SQLModel):
    id: int
    email: str
    role: UserRole
    is_active: bool

class UserLogin(SQLModel):
    email: str
    password: str

class Token(SQLModel):
    access_token: str
    token_type: str

class TokenData(SQLModel):
    email: Optional[str] = None
    role: Optional[str] = None

# 2. Transaction Schemas
class TransactionCreate(SQLModel):
    ticker: str
    amount: float
    transaction_type: str
    justification: str 

class TransactionRead(SQLModel):
    id: int
    ticker: str
    amount: float
    transaction_type: str
    risk_score: RiskLevel
    status: TransactionStatus
    justification : str
    created_at: datetime