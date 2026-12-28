# SmartSense AI - Property & Expense Intelligence System

[![CI](https://github.com/harshith1432/Expense-management-system-/actions/workflows/ci.yml/badge.svg)](https://github.com/harshith1432/Expense-management-system-/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Python](https://img.shields.io/badge/python-3.12-blue.svg)

SmartSense AI is a premium, high-performance financial management platform designed for property owners (specifically PG and Hostel owners) to track income, automate expense monitoring, and gain AI-driven insights into their business performance.

## ✨ Features

-   **Premium Glassmorphic UI**: A stunning, modern interface with smooth animations and interactive components.
-   **Dynamic Dashboard**: Real-time overview of Total Income, Total Expenses, and Net Profit.
-   **AI-Powered Insights**: Automatic detection of spending trends and anomalies using intelligent analysis.
-   **Seamless Navigation (SPA)**: A fast, single-page experience with instant view switching.
-   **Transaction Management**: Full CRUD support for Income and Expense records with smart category filtering and search.
-   **Organization Settings**: Personalized property management with customizable categories and organizational profiles.
-   **Secure Authentication**: JWT-based secure login and registration with personalized user profiles.

## 🚀 Tech Stack

-   **Frontend**: Vanilla HTML5, CSS3 (Modern Flex/Grid, Custom Properties), Modern JavaScript (ES6+).
-   **Backend**: Python, Flask, SQLAlchemy (ORM).
-   **Database**: PostgreSQL (via Neon DB).
-   **Security**: JWT (JSON Web Tokens), SHA-256 password hashing.
-   **Data Analysis**: Pandas for trend analysis and insights logic.

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8+
- PostgreSQL Database (or Neon account)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "Expense Maintenance System for pg"
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure your `.env` file:
   Create a `.env` file in the `backend/` directory with the following:
   ```env
   DATABASE_URL=postgresql://user:password@host:port/dbname
   SECRET_KEY=your_super_secret_key
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

### 3. Database Initialization
Run the seeding script to set up basic categories and initial structure:
```bash
python seed.py
```

### 4. Running the Application
Start the Flask server:
```bash
python app.py
```
The application will automatically open in your default browser at `http://127.0.0.1:8000`.

## 📈 Usage

1.  **Sign Up**: Create a new account with your property name.
2.  **Add Transactions**: Use the "Quick Actions" on the dashboard to record new Income or Expenses.
3.  **Monitor Performance**: Check the "Hero Metrics" on the dashboard for instant financial status.
4.  **Analyze Trends**: Visit the "Insights" tab to see AI-generated reports on your spending habits.
5.  **Customize**: Use the "Settings" tab to add custom categories specific to your property needs.

## 🛡️ License
Distribute under the MIT License. See `LICENSE` for more information.

---

