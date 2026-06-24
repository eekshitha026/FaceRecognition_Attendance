"""Seed default admin user. Run after database schema is applied."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.face_recognition_service import FaceRecognitionService
from app.utils.db import get_db_connection, close_db_connection
from app import create_app

DEFAULT_USERNAME = 'admin'
DEFAULT_PASSWORD = 'admin123'


def seed_admin():
  app = create_app()
  with app.app_context():
    service = FaceRecognitionService()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
      password_hash = service.hash_password(DEFAULT_PASSWORD)
      cursor.execute(
        '''
        INSERT INTO admins (username, password_hash)
        VALUES (%s, %s)
        ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)
        ''',
        (DEFAULT_USERNAME, password_hash),
      )
      conn.commit()
      print(f'Admin seeded: username={DEFAULT_USERNAME}, password={DEFAULT_PASSWORD}')
    finally:
      cursor.close()
      close_db_connection(conn)


if __name__ == '__main__':
  seed_admin()
