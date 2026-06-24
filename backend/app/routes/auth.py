from flask import Blueprint, jsonify, request

from app.services.face_recognition_service import FaceRecognitionService
from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import create_access_token

auth_bp = Blueprint('auth', __name__)
face_service = FaceRecognitionService()


@auth_bp.route('/login', methods=['POST'])
def login():
  data = request.get_json() or {}
  username = data.get('username', '').strip()
  password = data.get('password', '')

  if not username or not password:
    return jsonify({'error': 'Username and password are required'}), 400

  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT id, username, password_hash FROM admins WHERE username = %s', (username,))
    admin = cursor.fetchone()

    if not admin or not face_service.verify_password(password, admin['password_hash']):
      return jsonify({'error': 'Invalid username or password'}), 401

    token = create_access_token(admin['id'], admin['username'])
    return jsonify({
      'token': token,
      'admin': {'id': admin['id'], 'username': admin['username']},
    })
  finally:
    cursor.close()
    close_db_connection(conn)


@auth_bp.route('/register', methods=['POST'])
def register_admin():
  data = request.get_json() or {}
  username = data.get('username', '').strip()
  password = data.get('password', '')

  if not username or not password:
    return jsonify({'error': 'Username and password are required'}), 400

  conn = get_db_connection()
  cursor = conn.cursor()
  try:
    password_hash = face_service.hash_password(password)
    cursor.execute(
      'INSERT INTO admins (username, password_hash) VALUES (%s, %s)',
      (username, password_hash),
    )
    conn.commit()
    return jsonify({'message': 'Admin created successfully'}), 201
  except Exception as exc:
    conn.rollback()
    if 'Duplicate' in str(exc):
      return jsonify({'error': 'Username already exists'}), 409
    return jsonify({'error': str(exc)}), 500
  finally:
    cursor.close()
    close_db_connection(conn)
