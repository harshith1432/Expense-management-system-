from flask import Blueprint, jsonify, g
from sqlalchemy.orm import Session
from models.transaction import Transaction
from models.organization import Category
from database import get_db
from auth import token_required
import pandas as pd
from datetime import datetime, timedelta

insights_bp = Blueprint('insights', __name__)

@insights_bp.route('/<org_id>', methods=['GET'])
@token_required
def get_insights(org_id):
    db = next(get_db())
    current_user = g.current_user
    
    # 1. Fetch transactions for the last 90 days
    ninety_days_ago = datetime.utcnow() - timedelta(days=90)
    transactions = db.query(Transaction).filter(
        Transaction.org_id == str(org_id),
        Transaction.date >= ninety_days_ago,
        Transaction.type == 'EXPENSE'
    ).all()

    if not transactions:
        return jsonify({"insights": ["Not enough data to generate insights yet."]})

    # Convert to DataFrame
    df = pd.DataFrame([{
        "amount": float(t.amount),
        "date": t.date,
        "category_name": t.category if t.category else "Uncategorized"
    } for t in transactions])

    # 2. Logic: Waste Detection & Trends
    insights = []
    
    # Example logic: Categorical sum
    monthly_summary = df.groupby([df['date'].dt.to_period('M'), 'category_name'])['amount'].sum().unstack(fill_value=0)

    if len(monthly_summary) >= 2:
        last_month = monthly_summary.iloc[-2]
        this_month = monthly_summary.iloc[-1]
        
        for category in last_month.index:
            if last_month[category] > 0:
                percent_change = ((this_month.get(category, 0) - last_month[category]) / last_month[category]) * 100
                if percent_change > 15:
                    insights.append(f"Spending on '{category}' is {percent_change:.1f}% higher than last month.")

    # 3. Example logic: Frequent small purchases
    freq_summary = df['category_name'].value_counts()
    for cat, count in freq_summary.items():
        if count > 10 and cat.lower() in ['food purchases', 'groceries']:
            insights.append(f"You made {count} purchases for {cat}. Consider bulk buying to reduce overall costs.")

    if not insights:
        insights.append("Spending patterns are stable. Keep up the good work!")

    return jsonify({"insights": insights})
