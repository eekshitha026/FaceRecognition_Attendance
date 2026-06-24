from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request

from app.services.face_recognition_service import FaceRecognitionService
from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import token_required

attendance_bp = Blueprint('attendance', __name__)
face_service = FaceRecognitionService()


@attendance_bp.route('/recognize', methods=['POST'])
@token_required
def recognize_attendance():
  data = request.get_json() or {}
  image_data = data.get('image')

  if not image_data:
    return jsonify({'error': 'Image data is required'}), 400

  result = face_service.recognize_and_mark(image_data)
  status = 200 if result.get('success') else 400
  return jsonify(result), status


@attendance_bp.route('/today', methods=['GET'])
@token_required
def get_today_attendance():
  today = datetime.now().date()
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute(
      '''
      SELECT a.*, s.student_id, s.name, s.department
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.attendance_date = %s
      ORDER BY a.check_in_time DESC
      ''',
      (today,),
    )
    records = cursor.fetchall()
    for record in records:
      record['attendance_date'] = record['attendance_date'].isoformat()
      record['check_in_time'] = str(record['check_in_time'])
    return jsonify({'attendance': records, 'date': today.isoformat()})
  finally:
    cursor.close()
    close_db_connection(conn)


@attendance_bp.route('/reports', methods=['GET'])
@token_required
def attendance_reports():
  start_date = request.args.get('start_date')
  end_date = request.args.get('end_date')
  student_id = request.args.get('student_id')

  if not start_date or not end_date:
    end = datetime.now().date()
    start = end - timedelta(days=30)
    start_date = start.isoformat()
    end_date = end.isoformat()

  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    query = '''
      SELECT a.*, s.student_id, s.name, s.department
      FROM attendance a
      JOIN students s ON s.id = a.student_id
      WHERE a.attendance_date BETWEEN %s AND %s
    '''
    params = [start_date, end_date]

    if student_id:
      query += ' AND s.id = %s'
      params.append(student_id)

    query += ' ORDER BY a.attendance_date DESC, a.check_in_time DESC'
    cursor.execute(query, params)
    records = cursor.fetchall()

    for record in records:
      record['attendance_date'] = record['attendance_date'].isoformat()
      record['check_in_time'] = str(record['check_in_time'])

    return jsonify({
      'records': records,
      'start_date': start_date,
      'end_date': end_date,
    })
  finally:
    cursor.close()
    close_db_connection(conn)


@attendance_bp.route('/monthly-summary', methods=['GET'])
@token_required
def monthly_summary():
  year = int(request.args.get('year', datetime.now().year))
  month = int(request.args.get('month', datetime.now().month))

  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute(
      '''
      SELECT
        s.id,
        s.student_id,
        s.name,
        COUNT(a.id) AS days_present
      FROM students s
      LEFT JOIN attendance a ON a.student_id = s.id
        AND YEAR(a.attendance_date) = %s
        AND MONTH(a.attendance_date) = %s
      WHERE s.is_active = 1
      GROUP BY s.id, s.student_id, s.name
      ORDER BY s.name
      ''',
      (year, month),
    )
    summary = cursor.fetchall()
    return jsonify({'summary': summary, 'year': year, 'month': month})
  finally:
    cursor.close()
    close_db_connection(conn)
