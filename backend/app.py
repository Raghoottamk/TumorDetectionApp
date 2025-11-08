import os
from flask import Flask, request, jsonify, send_from_directory, current_app
from flask_cors import CORS
from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from config import Config
from auth import auth_bp
from utils import predict_tumor

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
CORS(app)  # Allow cross-origin requests from our React app
mongo = PyMongo(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)

# Register blueprints
app.register_blueprint(auth_bp, url_prefix='/auth')

# Store mongo and bcrypt in app extensions for blueprints
app.extensions['pymongo'] = mongo
app.extensions['bcrypt'] = bcrypt

# --- Main API Routes ---

@app.route('/api/upload', methods=['POST'])
@jwt_required()
def upload_image():
    if 'file' not in request.files:
        return jsonify({"msg": "No file part"}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({"msg": "No selected file"}), 400

    if file:
        # --- THIS IS THE FIX (Part 1) ---
        # The identity is now the username string
        username = get_jwt_identity()
        
        # We need to get the user's ID from the database
        user = mongo.db.users.find_one({"username": username})
        if not user:
            return jsonify({"msg": "User not found"}), 404
            
        user_id = str(user['_id'])
        # ------------------------------

        # Create user-specific upload directory
        user_upload_dir = os.path.join(Config.UPLOAD_FOLDER, f"{user_id}_{username}")
        os.makedirs(user_upload_dir, exist_ok=True)
        
        # Save the file
        filename = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{file.filename}"
        file_path = os.path.join(user_upload_dir, filename)
        file.save(file_path)

        # Run prediction
        try:
            result_text, confidence_score = predict_tumor(file_path)

            # Save result to MongoDB
            upload_record = {
                "user_id": user['_id'], # Use the ObjectId
                "username": username,
                "filename": filename,
                "file_path": file_path,
                "result": result_text,
                "confidence": confidence_score,
                "uploaded_at": datetime.now()
            }
            mongo.db.uploads.insert_one(upload_record)

            return jsonify({
                "result": result_text,
                "confidence": f"{confidence_score * 100:.2f}",
                "file_path": f"/uploads/{user_id}_{username}/{filename}" # Return a web-accessible path
            }), 200

        except Exception as e:
            return jsonify({"msg": f"Prediction error: {str(e)}"}), 500

@app.route('/api/history', methods=['GET'])
@jwt_required()
def get_history():
    # --- THIS IS THE FIX (Part 2) ---
    # The identity is the username string
    username = get_jwt_identity()
    
    # Get user details from the DB
    user = mongo.db.users.find_one({"username": username})
    if not user:
        return jsonify({"msg": "User not found"}), 404
        
    user_id_obj = user['_id'] # This is an ObjectId
    user_id_str = str(user_id_obj)
    # ------------------------------

    # Find uploads for the current user, sort by date descending
    uploads = mongo.db.uploads.find({"user_id": user_id_obj}).sort("uploaded_at", -1)
    
    result_list = []
    for upload in uploads:
        result_list.append({
            "id": str(upload['_id']),
            "filename": upload['filename'],
            "result": upload['result'],
            "confidence": f"{upload['confidence'] * 100:.2f}",
            "uploaded_at": upload['uploaded_at'].strftime('%Y-%m-%d %H:%M:%S'),
            # Use the variables we fetched
            "file_path": f"/uploads/{user_id_str}_{username}/{upload['filename']}"
        })

    return jsonify(result_list), 200

# Route to serve the uploaded images
@app.route('/uploads/<path:filename>')
def get_uploaded_file(filename):
    # This serves files from the /uploads directory
    return send_from_directory(Config.UPLOAD_FOLDER, filename)

@app.route('/api/hello', methods=['GET'])
def hello():
    return jsonify({"msg": "Flask backend is running!"})

if __name__ == '__main__':
    # Make sure the base upload folder exists
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    app.run(debug=True, host='0.0.0.0', port=5000)