import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


class Config:
  SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
  JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'jwt-dev-secret')
  JWT_EXPIRATION_HOURS = int(os.getenv('JWT_EXPIRATION_HOURS', 24))
  JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=JWT_EXPIRATION_HOURS)

  MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
  MYSQL_PORT = int(os.getenv('MYSQL_PORT', 3306))
  MYSQL_USER = os.getenv('MYSQL_USER', 'root')
  MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
  MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'attendance_system')
  MYSQL_POOL_SIZE = int(os.getenv('MYSQL_POOL_SIZE', 5))

  DATASET_PATH = os.getenv('DATASET_PATH', os.path.join(BASE_DIR, '..', 'dataset'))
  MODELS_PATH = os.getenv('MODELS_PATH', os.path.join(BASE_DIR, '..', 'models'))
  UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', os.path.join(BASE_DIR, '..', 'dataset', 'uploads'))
  UNKNOWN_FOLDER = os.getenv('UNKNOWN_FOLDER', os.path.join(BASE_DIR, '..', 'dataset', 'unknown'))

  FACE_RECOGNITION_TOLERANCE = float(os.getenv('FACE_RECOGNITION_TOLERANCE', 0.5))
  LATE_THRESHOLD_HOUR = int(os.getenv('LATE_THRESHOLD_HOUR', 9))
  LATE_THRESHOLD_MINUTE = int(os.getenv('LATE_THRESHOLD_MINUTE', 30))

  MAX_CONTENT_LENGTH = 16 * 1024 * 1024
