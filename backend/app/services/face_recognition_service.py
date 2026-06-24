import os
import json
import pickle
from datetime import datetime, time

import bcrypt
import cv2
import face_recognition
import numpy as np

from app.config import Config
from app.utils.db import get_db_connection, close_db_connection


class FaceRecognitionService:
  def __init__(self):
    self.known_encodings = []
    self.known_student_ids = []
    self.known_names = []
    self.model_path = os.path.join(Config.MODELS_PATH, 'face_model.pkl')
    os.makedirs(Config.DATASET_PATH, exist_ok=True)
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(Config.UNKNOWN_FOLDER, exist_ok=True)
    os.makedirs(Config.MODELS_PATH, exist_ok=True)

  def hash_password(self, password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

  def verify_password(self, password, password_hash):
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

  def decode_base64_image(self, image_data):
    if ',' in image_data:
      image_data = image_data.split(',', 1)[1]
    image_bytes = np.frombuffer(
      __import__('base64').b64decode(image_data), dtype=np.uint8
    )
    image = cv2.imdecode(image_bytes, cv2.IMREAD_COLOR)
    if image is None:
      raise ValueError('Invalid image data')
    return image

  def save_image(self, image, folder, filename):
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, filename)
    cv2.imwrite(path, image)
    return path

  def generate_encodings_from_image(self, image):
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    face_locations = face_recognition.face_locations(rgb_image)
    if not face_locations:
      return None, []
    encodings = face_recognition.face_encodings(rgb_image, face_locations)
    return encodings, face_locations

  def register_face(self, student_db_id, student_code, image_data, source='webcam'):
    image = self.decode_base64_image(image_data)
    encodings, locations = self.generate_encodings_from_image(image)

    if not encodings:
      return {'success': False, 'message': 'No face detected in image'}

    student_folder = os.path.join(Config.DATASET_PATH, student_code)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f'{student_code}_{timestamp}.jpg'
    image_path = self.save_image(image, student_folder, filename)

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
      encoding_list = encodings[0].tolist()
      cursor.execute(
        '''
        INSERT INTO face_encodings (student_id, encoding_data, image_path)
        VALUES (%s, %s, %s)
        ''',
        (student_db_id, json.dumps(encoding_list), image_path),
      )
      conn.commit()
      return {
        'success': True,
        'message': 'Face registered successfully',
        'image_path': image_path,
        'faces_detected': len(locations),
      }
    except Exception as exc:
      conn.rollback()
      return {'success': False, 'message': str(exc)}
    finally:
      cursor.close()
      close_db_connection(conn)

  def train_model(self):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
      cursor.execute(
        '''
        SELECT fe.encoding_data, s.id, s.student_id, s.name
        FROM face_encodings fe
        JOIN students s ON s.id = fe.student_id
        WHERE s.is_active = 1
        '''
      )
      rows = cursor.fetchall()

      if not rows:
        return {'success': False, 'message': 'No face encodings found to train'}

      self.known_encodings = []
      self.known_student_ids = []
      self.known_names = []

      for row in rows:
        encoding = np.array(json.loads(row['encoding_data']))
        self.known_encodings.append(encoding)
        self.known_student_ids.append(row['id'])
        self.known_names.append(row['name'])

      model_data = {
        'encodings': self.known_encodings,
        'student_ids': self.known_student_ids,
        'names': self.known_names,
        'trained_at': datetime.now().isoformat(),
      }
      with open(self.model_path, 'wb') as model_file:
        pickle.dump(model_data, model_file)

      return {
        'success': True,
        'message': 'Model trained successfully',
        'total_encodings': len(self.known_encodings),
        'unique_students': len(set(self.known_student_ids)),
      }
    except Exception as exc:
      return {'success': False, 'message': str(exc)}
    finally:
      cursor.close()
      close_db_connection(conn)

  def load_model(self):
    if os.path.exists(self.model_path):
      with open(self.model_path, 'rb') as model_file:
        model_data = pickle.load(model_file)
      self.known_encodings = model_data['encodings']
      self.known_student_ids = model_data['student_ids']
      self.known_names = model_data['names']
      return True
    return self._load_from_database()

  def _load_from_database(self):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
      cursor.execute(
        '''
        SELECT fe.encoding_data, s.id, s.name
        FROM face_encodings fe
        JOIN students s ON s.id = fe.student_id
        WHERE s.is_active = 1
        '''
      )
      rows = cursor.fetchall()
      if not rows:
        return False

      self.known_encodings = []
      self.known_student_ids = []
      self.known_names = []

      for row in rows:
        self.known_encodings.append(np.array(json.loads(row['encoding_data'])))
        self.known_student_ids.append(row['id'])
        self.known_names.append(row['name'])
      return True
    finally:
      cursor.close()
      close_db_connection(conn)

  def _get_attendance_status(self):
    now = datetime.now().time()
    late_time = time(Config.LATE_THRESHOLD_HOUR, Config.LATE_THRESHOLD_MINUTE)
    return 'late' if now > late_time else 'present'

  def _mark_attendance(self, student_db_id):
    today = datetime.now().date()
    now_time = datetime.now().time()
    status = self._get_attendance_status()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
      cursor.execute(
        'SELECT id FROM attendance WHERE student_id = %s AND attendance_date = %s',
        (student_db_id, today),
      )
      existing = cursor.fetchone()
      if existing:
        return {'marked': False, 'reason': 'already_marked', 'status': status}

      cursor.execute(
        '''
        INSERT INTO attendance (student_id, attendance_date, check_in_time, status)
        VALUES (%s, %s, %s, %s)
        ''',
        (student_db_id, today, now_time, status),
      )
      conn.commit()
      return {'marked': True, 'status': status, 'time': now_time.strftime('%H:%M:%S')}
    except Exception as exc:
      conn.rollback()
      return {'marked': False, 'reason': str(exc)}
    finally:
      cursor.close()
      close_db_connection(conn)

  def _save_unknown_person(self, face_image):
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_%f')
    filename = f'unknown_{timestamp}.jpg'
    image_path = self.save_image(face_image, Config.UNKNOWN_FOLDER, filename)

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
      cursor.execute(
        'INSERT INTO unknown_persons (image_path, notes) VALUES (%s, %s)',
        (image_path, 'Detected during attendance monitoring'),
      )
      conn.commit()
      return image_path
    except Exception:
      conn.rollback()
      return image_path
    finally:
      cursor.close()
      close_db_connection(conn)

  def recognize_and_mark(self, image_data):
    if not self.known_encodings:
      loaded = self.load_model()
      if not loaded:
        return {'success': False, 'message': 'No trained model available. Please train the model first.'}

    image = self.decode_base64_image(image_data)
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    face_locations = face_recognition.face_locations(rgb_image)

    if not face_locations:
      return {'success': True, 'faces': [], 'message': 'No faces detected'}

    face_encodings = face_recognition.face_encodings(rgb_image, face_locations)
    results = []

    for encoding, location in zip(face_encodings, face_locations):
      top, right, bottom, left = location
      face_crop = image[top:bottom, left:right]

      if not self.known_encodings:
        unknown_path = self._save_unknown_person(face_crop if face_crop.size else image)
        results.append({
          'recognized': False,
          'name': 'Unknown',
          'student_id': None,
          'confidence': 0,
          'attendance': None,
          'unknown_image': unknown_path,
        })
        continue

      distances = face_recognition.face_distance(self.known_encodings, encoding)
      best_match_index = int(np.argmin(distances))
      best_distance = float(distances[best_match_index])
      confidence = max(0, round((1 - best_distance) * 100, 2))

      if best_distance <= Config.FACE_RECOGNITION_TOLERANCE:
        student_db_id = self.known_student_ids[best_match_index]
        name = self.known_names[best_match_index]
        attendance_result = self._mark_attendance(student_db_id)
        results.append({
          'recognized': True,
          'name': name,
          'student_id': student_db_id,
          'confidence': confidence,
          'attendance': attendance_result,
        })
      else:
        unknown_path = self._save_unknown_person(face_crop if face_crop.size else image)
        results.append({
          'recognized': False,
          'name': 'Unknown',
          'student_id': None,
          'confidence': confidence,
          'attendance': None,
          'unknown_image': unknown_path,
        })

    return {'success': True, 'faces': results}
