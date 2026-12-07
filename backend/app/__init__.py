import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS

db = SQLAlchemy()
migrate = Migrate()


def create_app():
    app = Flask(__name__)
    app.config.from_object("app.config.Config")
    allowed_origins = [origin.strip() for origin in os.environ.get("FRONTEND_ORIGINS", "*").split(",") if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)
    db.init_app(app)
    migrate.init_app(app, db)
    from app.models import models  # noqa: F401
    from app.api.routes import bp as api_bp
    app.register_blueprint(api_bp, url_prefix="/api")
    return app
