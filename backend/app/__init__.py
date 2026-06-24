from flask import Flask
from flask_cors import CORS

from app.config import Config
from app.utils.db import init_db_pool
from app.routes.auth import auth_bp
from app.routes.students import students_bp
from app.routes.face import face_bp
from app.routes.attendance import attendance_bp
from app.routes.dashboard import dashboard_bp
from app.routes.unknown import unknown_bp


def create_app():
  app = Flask(__name__)
  app.config.from_object(Config)

  CORS(app, resources={r'/api/*': {'origins': '*'}}, supports_credentials=True)

  init_db_pool(app)

  for folder in [Config.DATASET_PATH, Config.MODELS_PATH, Config.UPLOAD_FOLDER, Config.UNKNOWN_FOLDER]:
    import os
    os.makedirs(folder, exist_ok=True)

  app.register_blueprint(auth_bp, url_prefix='/api/auth')
  app.register_blueprint(students_bp, url_prefix='/api/students')
  app.register_blueprint(face_bp, url_prefix='/api/face')
  app.register_blueprint(attendance_bp, url_prefix='/api/attendance')
  app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
  app.register_blueprint(unknown_bp, url_prefix='/api/unknown')

  @app.route('/api/health')
  def health():
    return {'status': 'ok', 'message': 'Attendance System API is running'}

  return app
