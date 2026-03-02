from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class CategoryBase(BaseModel):
    name: str
    type: str

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: UUID
    org_id: UUID

    class Config:
        from_attributes = True

class OrganizationBase(BaseModel):
    name: str
    industry_type: str
    currency: str = "USD"

class OrganizationCreate(OrganizationBase):
    pass

class OrganizationResponse(OrganizationBase):
    id: UUID
    owner_id: UUID
    created_at: datetime
    categories: List[CategoryResponse] = []

    class Config:
        from_attributes = True

class BudgetCreate(BaseModel):
    category_id: UUID
    month_year: str
    limit_amount: float

class BudgetResponse(BudgetCreate):
    id: UUID
    org_id: UUID

    class Config:
        from_attributes = True
