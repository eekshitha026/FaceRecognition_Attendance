from flask import Blueprint, jsonify, request, send_file
import os

from app.utils.db import get_db_connection, close_db_connection
from app.utils.jwt_utils import token_required

unknown_bp = Blueprint('unknown', __name__)


@unknown_bp.route('', methods=['GET'])
@token_required
def get_unknown_persons():
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute(
      '''
      SELECT id, image_path, detected_at, notes
      FROM unknown_persons
      ORDER BY detected_at DESC
      LIMIT 100
      '''
    )
    records = cursor.fetchall()
    for record in records:
      if record.get('detected_at'):
        record['detected_at'] = record['detected_at'].isoformat()
    return jsonify({'unknown_persons': records})
  finally:
    cursor.close()
    close_db_connection(conn)


@unknown_bp.route('/<int:record_id>', methods=['DELETE'])
@token_required
def delete_unknown_person(record_id):
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT image_path FROM unknown_persons WHERE id = %s', (record_id,))
    record = cursor.fetchone()
    if not record:
      return jsonify({'error': 'Record not found'}), 404

    cursor.execute('DELETE FROM unknown_persons WHERE id = %s', (record_id,))
    conn.commit()

    if record['image_path'] and os.path.exists(record['image_path']):
      os.remove(record['image_path'])

    return jsonify({'message': 'Record deleted'})
  finally:
    cursor.close()
    close_db_connection(conn)


@unknown_bp.route('/image/<int:record_id>', methods=['GET'])
@token_required
def get_unknown_image(record_id):
  conn = get_db_connection()
  cursor = conn.cursor(dictionary=True)
  try:
    cursor.execute('SELECT image_path FROM unknown_persons WHERE id = %s', (record_id,))
    record = cursor.fetchone()
    if not record or not os.path.exists(record['image_path']):
      return jsonify({'error': 'Image not found'}), 404
    return send_file(record['image_path'], mimetype='image/jpeg')
  finally:
    cursor.close()
    close_db_connection(conn)
