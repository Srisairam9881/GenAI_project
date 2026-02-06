from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity
)
from extensions import db, bcrypt
from models import User
import re

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# ================= VALIDATION HELPERS =================

EMAIL_REGEX = r"^[\w\.-]+@[\w\.-]+\.\w+$"

def is_valid_email(email):
    return re.match(EMAIL_REGEX, email)

def is_valid_password(password):
    return len(password) >= 6


# ================= SIGNUP =================
@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()

    # ✅ Required fields check
    if not data:
        return jsonify({"message": "Invalid request body"}), 400

    username = data.get("username", "").strip().lower()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not username or not email or not password:
        return jsonify({
            "message": "Username, email and password are required"
        }), 400

    # ✅ Email validation
    if not is_valid_email(email):
        return jsonify({
            "message": "Invalid email format"
        }), 400

    # ✅ Password validation
    if not is_valid_password(password):
        return jsonify({
            "message": "Password must be at least 6 characters long"
        }), 400

    # ✅ Username already exists
    if User.query.filter_by(username=username).first():
        return jsonify({
            "message": "Username already taken, try a new one"
        }), 409

    # ✅ Email already exists
    if User.query.filter_by(email=email).first():
        return jsonify({
            "message": "Email already registered, try login"
        }), 409

    # ✅ Create new user
    user = User(
        username=username,
        email=email,
        password=bcrypt.generate_password_hash(password).decode("utf-8")
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "User registered successfully"
    }), 201


# ================= LOGIN =================
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Invalid request body"}), 400

    identifier = data.get("identifier", "").strip().lower()
    password = data.get("password", "")

    if not identifier or not password:
        return jsonify({
            "message": "Username/email and password are required"
        }), 400

    # ✅ Login using username OR email
    user = User.query.filter(
        (User.username == identifier) | (User.email == identifier)
    ).first()

    # ✅ Invalid credentials
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({
            "message": "Invalid username/email or password"
        }), 401

    # ✅ Create JWT tokens
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "username": user.username,
            "email": user.email
        }
    )

    refresh_token = create_refresh_token(
        identity=str(user.id)
    )

    return jsonify({
        "access_token": access_token,
        "refresh_token": refresh_token
    }), 200


# ================= REFRESH TOKEN =================
@auth_bp.route("/refresh", methods=["POST"])
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()

    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    new_access_token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "username": user.username,
            "email": user.email
        }
    )

    return jsonify({
        "access_token": new_access_token
    }), 200
