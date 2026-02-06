from flask import Flask
from flask_cors import CORS
from extensions import db, bcrypt, jwt
from routes.auth_routes import auth_bp
from routes.ml_routes import ml_bp
from config import Config

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # ✅ CORS for Angular
    CORS(
        app,
        supports_credentials=True,
        resources={r"/api/*": {"origins": "http://localhost:4200"}}
    )

    # ✅ Extensions
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)

    # ✅ Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(ml_bp)

    # ✅ DB
    with app.app_context():
        db.create_all()

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(port=8077, debug=True)
