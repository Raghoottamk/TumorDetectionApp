import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base config."""
    SECRET_KEY = os.environ.get('SECRET_KEY', 'a_very_secret_key_that_you_should_change')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'another_very_secret_jwt_key')
    
    # Point to the database running in Docker
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://mongo_db:27017/tumordb')
    
    # --- THIS IS THE FIX ---
    # Point to the new .keras file
    UPLOAD_FOLDER = 'uploads'
    MODEL_PATH = 'model/final_brain_tumor_model.keras'