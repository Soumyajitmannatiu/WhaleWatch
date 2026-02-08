from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models import Transaction, TransactionCreate, TransactionRead, User, UserRole, TransactionStatus
from app.auth import get_current_user, get_current_admin
from app.risk_engine import calculate_risk
from typing import Optional

router = APIRouter(prefix="/transactions", tags=["Transactions"])

@router.post("/", response_model=TransactionRead)
def create_transaction(
    transaction: TransactionCreate, 
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Submit a new transaction. 
    The 'Risk Engine' automatically assigns a risk score based on the justification.
    """
    risk_score = calculate_risk(transaction.justification)

    db_transaction = Transaction(
        **transaction.model_dump(),  
        user_id=current_user.id,     
        risk_score=risk_score       
    )
    
    session.add(db_transaction)
    session.commit()
    session.refresh(db_transaction)
    return db_transaction

@router.get("/", response_model=List[TransactionRead])
def read_transactions(
    view : Optional[str] = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """
    Smart View:
    - Auditors (Admins) see ALL transactions.
    - Analysts (Users) see only THEIR OWN transactions.
    """
    # 1. Global / Public Feed
    if view == "public":        
        statement = select(Transaction).where(Transaction.status == TransactionStatus.VERIFIED)
        return session.exec(statement).all()

    # 2. Personal / My Submissions
    if view == "personal":
        statement = select(Transaction).where(Transaction.user_id == current_user.id)
        return session.exec(statement).all()
    
    # 3. Default View (No parameter provided)
    if current_user.role == UserRole.AUDITOR:
        print('sending auditor')
        statement = select(Transaction).where(Transaction.status==TransactionStatus.PENDING)
    else:
        statement = select(Transaction).where(Transaction.user_id == current_user.id)
        
    results = session.exec(statement).all()
    return results

@router.patch("/verification/{transaction_id}/{status}", response_model=TransactionRead)
def verify_transaction(
    transaction_id: int,
    status: Optional[str]=None,
    admin_user: User = Depends(get_current_admin), 
    session: Session = Depends(get_session)
):
    """
    AUDITOR ONLY. Changes status from PENDING to VERIFIED.
    """
    transaction = session.get(Transaction, transaction_id)
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if status == 'verified':
        transaction.status = TransactionStatus.VERIFIED
    elif status == 'denied':
        transaction.status = TransactionStatus.DENIED
    session.add(transaction)
    session.commit()
    session.refresh(transaction)
    return transaction