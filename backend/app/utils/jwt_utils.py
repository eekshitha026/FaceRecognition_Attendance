from datetime import datetime, timedelta, timezone
from functools import wraps

import jwt
from flask import jsonify, request

from app.config import Config


def create_access_token(admin_id, username):
  payload = {
    'sub': admin_id,
    'username': username,
    'exp': datetime.now(timezone.utc) + Config.JWT_ACCESS_TOKEN_EXPIRES,
    'iat': datetime.now(timezone.utc),
  }
  return jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm='HS256')


def decode_token(token):
  return jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])


def token_required(f):
  @wraps(f)
  def decorated(*args, **kwargs):
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
      return jsonify({'error': 'Authorization token missing'}), 401

    token = auth_header.split(' ', 1)[1]
    try:
      payload = decode_token(token)
      request.admin_id = payload['sub']
      request.admin_username = payload.get('username')
    except jwt.ExpiredSignatureError:
      return jsonify({'error': 'Token has expired'}), 401
    except jwt.InvalidTokenError:
      return jsonify({'error': 'Invalid token'}), 401

    return f(*args, **kwargs)

  return decorated
