from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class TransactionBase(BaseModel):
    category: str
    amount: float
    type: str
    description: Optional[str] = None
    receipt_url: Optional[str] = None

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: UUID
    org_id: UUID
    user_id: UUID
    date: datetime

    class Config:
        from_attributes = True
