import os
from flask import Blueprint, jsonify, request

from app.config import Config
from app.services.face_recognition_service import FaceRecognitionService
from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import token_required

students_bp = Blueprint('students', __name__)
face_service = FaceRecognitionService()


@students_bp.route('', methods=['GET'])
@token_required
def get_students():
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute(
      '''
      SELECT s.*, COUNT(fe.id) AS face_count
      FROM students s
      LEFT JOIN face_encodings fe ON fe.student_id = s.id
      GROUP BY s.id
      ORDER BY s.created_at DESC
      '''
    )
    students = cursor.fetchall()
    for student in students:
      if student.get('created_at'):
        student['created_at'] = student['created_at'].isoformat()
      if student.get('updated_at'):
        student['updated_at'] = student['updated_at'].isoformat()
    return jsonify({'students': students})
  finally:
    cursor.close()
    close_db_connection(conn)


@students_bp.route('/<int:student_id>', methods=['GET'])
@token_required
def get_student(student_id):
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT * FROM students WHERE id = %s', (student_id,))
    student = cursor.fetchone()
    if not student:
      return jsonify({'error': 'Student not found'}), 404
  finally:
    cursor.close()
    close_db_connection(conn)
  return jsonify({'student': student})


@students_bp.route('', methods=['POST'])
@token_required
def create_student():
  data = request.get_json() or {}
  student_id = data.get('student_id', '').strip()
  name = data.get('name', '').strip()
  email = data.get('email', '').strip() or None
  department = data.get('department', '').strip() or None

  if not student_id or not name:
    return jsonify({'error': 'student_id and name are required'}), 400

  conn = get_db_connection()
  cursor = conn.cursor()
  try:
    cursor.execute(
      '''
      INSERT INTO students (student_id, name, email, department)
      VALUES (%s, %s, %s, %s)
      ''',
      (student_id, name, email, department),
    )
    conn.commit()
    return jsonify({'message': 'Student created', 'id': cursor.lastrowid}), 201
  except Exception as exc:
    conn.rollback()
    if 'Duplicate' in str(exc):
      return jsonify({'error': 'Student ID or email already exists'}), 409
    return jsonify({'error': str(exc)}), 500
  finally:
    cursor.close()
    close_db_connection(conn)


@students_bp.route('/<int:student_id>', methods=['PUT'])
@token_required
def update_student(student_id):
  data = request.get_json() or {}
  name = data.get('name', '').strip()
  email = data.get('email', '').strip() or None
  department = data.get('department', '').strip() or None
  is_active = data.get('is_active', 1)

  conn = get_db_connection()
  cursor = conn.cursor()
  try:
    cursor.execute(
      '''
      UPDATE students
      SET name = %s, email = %s, department = %s, is_active = %s
      WHERE id = %s
      ''',
      (name, email, department, is_active, student_id),
    )
    conn.commit()
    if cursor.rowcount == 0:
      return jsonify({'error': 'Student not found'}), 404
    return jsonify({'message': 'Student updated'})
  except Exception as exc:
    conn.rollback()
    return jsonify({'error': str(exc)}), 500
  finally:
    cursor.close()
    close_db_connection(conn)


@students_bp.route('/<int:student_id>', methods=['DELETE'])
@token_required
def delete_student(student_id):
  conn = get_db_connection()
  cursor = conn.cursor()
  try:
    cursor.execute('DELETE FROM students WHERE id = %s', (student_id,))
    conn.commit()
    if cursor.rowcount == 0:
      return jsonify({'error': 'Student not found'}), 404
    return jsonify({'message': 'Student deleted'})
  finally:
    cursor.close()
    close_db_connection(conn)


@students_bp.route('/<int:student_id>/upload-photo', methods=['POST'])
@token_required
def upload_student_photo(student_id):
  data = request.get_json() or {}
  image_data = data.get('image')

  if not image_data:
    return jsonify({'error': 'Image data is required'}), 400

  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT student_id FROM students WHERE id = %s', (student_id,))
    student = cursor.fetchone()
    if not student:
      return jsonify({'error': 'Student not found'}), 404

    image = face_service.decode_base64_image(image_data)
    filename = f'{student["student_id"]}_profile.jpg'
    photo_path = face_service.save_image(image, Config.UPLOAD_FOLDER, filename)

    cursor.execute('UPDATE students SET photo_path = %s WHERE id = %s', (photo_path, student_id))
    conn.commit()
    return jsonify({'message': 'Photo uploaded', 'photo_path': photo_path})
  except Exception as exc:
    conn.rollback()
    return jsonify({'error': str(exc)}), 500
  finally:
    cursor.close()
    close_db_connection(conn)
