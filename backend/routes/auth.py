from flask import Blueprint, request, jsonify
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from auth import get_password_hash, verify_password, create_access_token
from pydantic import ValidationError
from schemas.user import UserCreate

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    try:
        user_data = UserCreate(**data)
    except ValidationError as e:
        return jsonify(e.errors()), 400

    db = next(get_db())
    db_user = db.query(User).filter(User.email == user_data.email).first()
    if db_user:
        return jsonify({"detail": "Email already registered"}), 400
    
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password,
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return jsonify({
        "id": str(new_user.id),
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    # Handle both JSON and Form data for compatibility
    if request.is_json:
        username = request.json.get('username')
        password = request.json.get('password')
    else:
        username = request.form.get('username')
        password = request.form.get('password')

    if not username or not password:
        return jsonify({"detail": "Username and password required"}), 400

    db = next(get_db())
    user = db.query(User).filter(User.email == username).first()
    if not user or not verify_password(password, user.password_hash):
        return jsonify({"detail": "Incorrect email or password"}), 401
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return jsonify({
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "name": user.name,
            "email": user.email
        }
    })
