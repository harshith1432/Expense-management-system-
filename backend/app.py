import os
import webbrowser
from threading import Timer
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from database import engine, Base
from routes import auth_bp, organization_bp, transaction_bp, insights_bp

# Load environment variables
load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

def create_app():
    # Set frontend folder as static directory
    frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
    app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
    
    # Configuration
    app.config['SECRET_KEY'] = os.getenv("SECRET_KEY", "supersecretkey_change_in_production")
    
    # Initialize CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(organization_bp, url_prefix='/api/orgs')
    app.register_blueprint(transaction_bp, url_prefix='/api/transactions')
    app.register_blueprint(insights_bp, url_prefix='/api/insights')
    
    # Route to serve landing page (dashboard)
    @app.route('/')
    def index():
        return send_from_directory(app.static_folder, 'index.html')

    # Serve other frontend files (js, css, etc.)
    @app.route('/<path:path>')
    def serve_static(path):
        return send_from_directory(app.static_folder, path)

    @app.route('/api/status')
    def root():
        return jsonify({"message": "Smart Expense Intelligence System API is healthy"})

    return app

def open_browser():
    # Use a flag file to prevent multiple opens in the same session
    flag_path = os.path.join(os.path.dirname(__file__), ".browser_opened")
    if not os.path.exists(flag_path):
        with open(flag_path, "w") as f:
            f.write("opened")
        webbrowser.open("http://127.0.0.1:8000/")

if __name__ == "__main__":
    # Remove flag file on startup
    flag_path = os.path.join(os.path.dirname(__file__), ".browser_opened")
    if os.environ.get("WERKZEUG_RUN_MAIN") is None:
        if os.path.exists(flag_path):
            try: os.remove(flag_path)
            except: pass
        
        # Start browser timer in the parent process
        Timer(2.0, open_browser).start()
    
    app = create_app()
    app.run(host="0.0.0.0", port=8000, debug=True)
