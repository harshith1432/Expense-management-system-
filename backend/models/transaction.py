import uuid
from sqlalchemy import Column, String, ForeignKey, TIMESTAMP, func, Numeric, Text
from database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    org_id = Column(String(36), ForeignKey("organizations.id"))
    user_id = Column(String(36), ForeignKey("users.id"))
    category = Column(String(100))
    amount = Column(Numeric(12, 2))
    type = Column(String(20)) # INCOME, EXPENSE
    date = Column(TIMESTAMP, server_default=func.now())
    description = Column(Text)
    receipt_url = Column(Text, nullable=True)
