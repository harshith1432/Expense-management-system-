import uuid
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
from models.user import User
from models.organization import Organization, OrgMember
from models.transaction import Transaction
from auth import get_password_hash

def seed():
    db = SessionLocal()
    try:
        # 1. Create a Default User
        user = User(
            id=uuid.uuid4(),
            name="Harshith D",
            email="harshithkd6@gmail.com",
            password_hash=get_password_hash("password123"),
            role="Owner"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        # 2. Create a Default Organization
        org = Organization(
            id=uuid.uuid4(),
            owner_id=user.id,
            name="The Grand Resort PG",
            industry_type="Hostel",
            currency="INR"
        )
        db.add(org)
        db.commit()
        db.refresh(org)

        # 3. Add User as Member
        member = OrgMember(org_id=org.id, user_id=user.id, role="Owner")
        db.add(member)

        # 4. Add Predefined Transactions
        transactions = [
            Transaction(org_id=org.id, user_id=user.id, category="Food Purchases", amount=12500, type="EXPENSE", description="Groceries (Wholesale)"),
            Transaction(org_id=org.id, user_id=user.id, category="Room Booking", amount=15000, type="INCOME", description="Room 302 Rent"),
            Transaction(org_id=org.id, user_id=user.id, category="Utilities", amount=8200, type="EXPENSE", description="Electricity Bill (Wing A)"),
            Transaction(org_id=org.id, user_id=user.id, category="Salaries & Wages", amount=45000, type="EXPENSE", description="Staff Salaries"),
            Transaction(org_id=org.id, user_id=user.id, category="Maintenance", amount=3500, type="EXPENSE", description="Plumbing Repairs")
        ]
        db.add_all(transactions)
        db.commit()

        print(f"Database seeded successfully!")
        print(f"User: {user.email} / password123")
        print(f"Org ID: {org.id}")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed()
