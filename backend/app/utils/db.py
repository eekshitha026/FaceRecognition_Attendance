import mysql.connector
from mysql.connector import pooling

from app.config import Config

_pool = None


def init_db_pool(app):
  global _pool
  _pool = pooling.MySQLConnectionPool(
    pool_name='attendance_pool',
    pool_size=Config.MYSQL_POOL_SIZE,
    pool_reset_session=True,
    host=Config.MYSQL_HOST,
    port=Config.MYSQL_PORT,
    user=Config.MYSQL_USER,
    password=Config.MYSQL_PASSWORD,
    database=Config.MYSQL_DATABASE,
    autocommit=False,
  )


def get_db_connection():
  if _pool is None:
    raise RuntimeError('Database pool not initialized')
  return _pool.get_connection()


def close_db_connection(conn):
  if conn and conn.is_connected():
    conn.close()
