from flask import Blueprint, request, jsonify, g
from sqlalchemy.orm import Session
from schemas.organization import OrganizationCreate
from models.organization import Organization, OrgMember
from database import get_db
from auth import token_required
from pydantic import ValidationError

organization_bp = Blueprint('organization', __name__)

@organization_bp.route('', methods=['POST'])
@organization_bp.route('/', methods=['POST'])
@token_required
def create_organization():
    data = request.json
    try:
        org_data = OrganizationCreate(**data)
    except ValidationError as e:
        return jsonify(e.errors()), 400

    db = next(get_db())
    current_user = g.current_user
    
    new_org = Organization(
        owner_id=current_user.id,
        name=org_data.name,
        industry_type=org_data.industry_type,
        currency=org_data.currency
    )
    db.add(new_org)
    db.commit()
    db.refresh(new_org)
    
    # Add owner as member
    org_member = OrgMember(
        org_id=new_org.id,
        user_id=current_user.id,
        role="Owner"
    )
    db.add(org_member)
    db.commit()
    
    return jsonify({
        "id": str(new_org.id),
        "name": new_org.name,
        "industry_type": new_org.industry_type,
        "currency": new_org.currency,
        "owner_id": str(new_org.owner_id)
    }), 201

@organization_bp.route('', methods=['GET'])
@organization_bp.route('/', methods=['GET'])
@token_required
def get_organizations():
    db = next(get_db())
    current_user = g.current_user
    
    # Get orgs where user is a member
    org_ids = db.query(OrgMember.org_id).filter(OrgMember.user_id == current_user.id).all()
    org_ids = [o.org_id for o in org_ids]
    
    orgs = db.query(Organization).filter(Organization.id.in_(org_ids)).all()
    
    return jsonify([{
        "id": str(org.id),
        "name": org.name,
        "industry_type": org.industry_type,
        "currency": org.currency,
        "owner_id": str(org.owner_id),
        "created_at": org.created_at.isoformat() if org.created_at else None
    } for org in orgs])
