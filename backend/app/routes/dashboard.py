from datetime import datetime, timedelta

from flask import Blueprint, jsonify

from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import token_required

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/stats', methods=['GET'])
@token_required
def dashboard_stats():
  today = datetime.now().date()
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT COUNT(*) AS total FROM students WHERE is_active = 1')
    total_students = cursor.fetchone()['total']

    cursor.execute(
      'SELECT COUNT(DISTINCT student_id) AS present FROM attendance WHERE attendance_date = %s',
      (today,),
    )
    present_today = cursor.fetchone()['present']

    absent_today = max(0, total_students - present_today)
    percentage = round((present_today / total_students * 100), 2) if total_students > 0 else 0

    cursor.execute(
      '''
      SELECT attendance_date, COUNT(DISTINCT student_id) AS present_count
      FROM attendance
      WHERE attendance_date >= %s
      GROUP BY attendance_date
      ORDER BY attendance_date
      ''',
      (today - timedelta(days=6),),
    )
    daily_chart = cursor.fetchall()
    for row in daily_chart:
      row['attendance_date'] = row['attendance_date'].isoformat()

    cursor.execute(
      '''
      SELECT DATE_FORMAT(attendance_date, '%%Y-%%m') AS month,
             COUNT(*) AS total_attendance
      FROM attendance
      WHERE attendance_date >= %s
      GROUP BY DATE_FORMAT(attendance_date, '%%Y-%%m')
      ORDER BY month
      ''',
      (today - timedelta(days=180),),
    )
    monthly_chart = cursor.fetchall()

    cursor.execute('SELECT COUNT(*) AS total FROM unknown_persons')
    unknown_count = cursor.fetchone()['total']

    return jsonify({
      'total_students': total_students,
      'present_today': present_today,
      'absent_today': absent_today,
      'attendance_percentage': percentage,
      'daily_chart': daily_chart,
      'monthly_chart': monthly_chart,
      'unknown_persons_count': unknown_count,
      'date': today.isoformat(),
    })
  finally:
    cursor.close()
    close_db_connection(conn)
