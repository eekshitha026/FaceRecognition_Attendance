from flask import Blueprint, jsonify, request

from app.services.face_recognition_service import FaceRecognitionService
from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import token_required

face_bp = Blueprint('face', __name__)
face_service = FaceRecognitionService()


@face_bp.route('/register', methods=['POST'])
@token_required
def register_face():
  data = request.get_json() or {}
  student_id = data.get('student_id')
  image_data = data.get('image')

  if not student_id or not image_data:
    return jsonify({'error': 'student_id and image are required'}), 400

  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT id, student_id FROM students WHERE id = %s', (student_id,))
    student = cursor.fetchone()
    if not student:
      return jsonify({'error': 'Student not found'}), 404

    result = face_service.register_face(student['id'], student['student_id'], image_data)
    status = 200 if result.get('success') else 400
    return jsonify(result), status
  finally:
    cursor.close()
    close_db_connection(conn)


@face_bp.route('/train', methods=['POST'])
@token_required
def train_model():
  result = face_service.train_model()
  status = 200 if result.get('success') else 400
  return jsonify(result), status


@face_bp.route('/encodings/<int:student_id>', methods=['GET'])
@token_required
def get_student_encodings(student_id):
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute(
      '''
      SELECT id, image_path, created_at
      FROM face_encodings
      WHERE student_id = %s
      ORDER BY created_at DESC
      ''',
      (student_id,),
    )
    encodings = cursor.fetchall()
    for enc in encodings:
      if enc.get('created_at'):
        enc['created_at'] = enc['created_at'].isoformat()
    return jsonify({'encodings': encodings})
  finally:
    cursor.close()
    close_db_connection(conn)
