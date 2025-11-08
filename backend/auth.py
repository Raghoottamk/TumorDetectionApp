from flask import Blueprint, request, jsonify
from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token
import pymongo # Import for error handling
from flask import current_app

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    mongo = current_app.extensions['pymongo']
    bcrypt = current_app.extensions['bcrypt']
    
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "Username and password are required"}), 400

    if mongo.db.users.find_one({"username": username}):
        return jsonify({"msg": "Username already exists"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    try:
        mongo.db.users.insert_one({
            "username": username,
            "password": hashed_password
        })
        return jsonify({"msg": "User registered successfully"}), 201
    except pymongo.errors.OperationFailure as e:
        return jsonify({"msg": f"Database error: {e}"}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    mongo = current_app.extensions['pymongo']
    bcrypt = current_app.extensions['bcrypt']

    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"msg": "Username and password are required"}), 400

    user = mongo.db.users.find_one({"username": username})

    if user and bcrypt.check_password_hash(user['password'], password):
        
        # --- THIS IS THE FIX ---
        # The identity is now just the username (a string), not an object.
        access_token = create_access_token(identity=user['username'])
        # -----------------------

        return jsonify(access_token=access_token), 200
    else:
        return jsonify({"msg": "Invalid credentials"}), 401