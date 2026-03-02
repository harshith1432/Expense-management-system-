import uuid
from sqlalchemy import Column, String, ForeignKey, TIMESTAMP, func, Numeric
from sqlalchemy.dialects.postgresql import UUID
from database import Base

class Organization(Base):
    __tablename__ = "organizations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = Column(String(36), ForeignKey("users.id"))
    name = Column(String(255))
    industry_type = Column(String(100))
    currency = Column(String(10), default="USD")
    created_at = Column(TIMESTAMP, server_default=func.now())

class OrgMember(Base):
    __tablename__ = "org_members"

    org_id = Column(String(36), ForeignKey("organizations.id"), primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id"), primary_key=True)
    role = Column(String(50))

class Category(Base):
    __tablename__ = "categories"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    org_id = Column(String(36), ForeignKey("organizations.id"))
    name = Column(String(100))
    type = Column(String(20)) # INCOME, EXPENSE

class Budget(Base):
    __tablename__ = "budgets"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    org_id = Column(String(36), ForeignKey("organizations.id"))
    category_id = Column(String(36), ForeignKey("categories.id"))
    month_year = Column(String(7)) # YYYY-MM
    limit_amount = Column(Numeric(12, 2))
