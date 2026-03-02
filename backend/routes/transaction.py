from flask import Blueprint, request, jsonify, g
from sqlalchemy.orm import Session
from schemas.transaction import TransactionCreate
from models.transaction import Transaction
from database import get_db
from auth import token_required
from pydantic import ValidationError

transaction_bp = Blueprint('transaction', __name__)

@transaction_bp.route('', methods=['POST'])
@transaction_bp.route('/', methods=['POST'])
@token_required
def add_transaction():
    org_id = request.args.get('org_id')
    if not org_id:
        return jsonify({"detail": "org_id is required"}), 400
    
    data = request.json
    try:
        transaction_data = TransactionCreate(**data)
    except ValidationError as e:
        return jsonify(e.errors()), 400

    db = next(get_db())
    current_user = g.current_user
    
    # Diagnostic logging
    print("TX SAVE DIAGNOSTIC:")
    print(f" - org_id: {org_id} ({type(org_id)})")
    print(f" - user_id: {current_user.id} ({type(current_user.id)})")
    print(f" - category: {transaction_data.category} ({type(transaction_data.category)})")
    print(f" - amount: {transaction_data.amount} ({type(transaction_data.amount)})")
    
    new_transaction = Transaction(
        org_id=str(org_id),
        user_id=str(current_user.id),
        category=str(transaction_data.category),
        amount=float(transaction_data.amount),
        type=str(transaction_data.type),
        description=str(transaction_data.description) if transaction_data.description else None,
        receipt_url=str(transaction_data.receipt_url) if transaction_data.receipt_url else None
    )
    try:
        db.add(new_transaction)
        db.commit()
        db.refresh(new_transaction)
    except Exception as e:
        db.rollback()
        print(f"ERROR ADDING TRANSACTION: {str(e)}")
        return jsonify({"detail": "Database error", "error": str(e)}), 500
    
    return jsonify({
        "id": str(new_transaction.id),
        "org_id": str(new_transaction.org_id),
        "user_id": str(new_transaction.user_id),
        "category": new_transaction.category,
        "amount": float(new_transaction.amount),
        "type": new_transaction.type,
        "description": new_transaction.description,
        "receipt_url": new_transaction.receipt_url,
        "date": new_transaction.date.isoformat() if new_transaction.date else None
    }), 201

@transaction_bp.route('', methods=['GET'])
@transaction_bp.route('/', methods=['GET'])
@token_required
def get_transactions():
    org_id = request.args.get('org_id')
    if not org_id:
        return jsonify({"detail": "org_id is required"}), 400
    
    trans_type = request.args.get('type')
    
    db = next(get_db())
    current_user = g.current_user
    
    query = db.query(Transaction).filter(Transaction.org_id == org_id)
    if trans_type:
        query = query.filter(Transaction.type == trans_type)
    
    transactions = query.order_by(Transaction.date.desc()).all()
    
    return jsonify([{
        "id": str(t.id),
        "org_id": str(t.org_id),
        "user_id": str(t.user_id),
        "category": t.category,
        "amount": float(t.amount),
        "type": t.type,
        "description": t.description,
        "receipt_url": t.receipt_url,
        "date": t.date.isoformat() if t.date else None
    } for t in transactions])
