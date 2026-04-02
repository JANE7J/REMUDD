import sqlite3
import os
from datetime import datetime

# Define database file path inside the backend folder
DB_PATH = os.path.join(os.path.dirname(__file__), 'remudd.db')

def get_db_connection():
    """Initializes and returns a SQLite connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Enables dict-like access to rows
    return conn

def init_db():
    """Initializes the SQLite database with the extensions table."""
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS extensions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            score INTEGER NOT NULL,
            category TEXT NOT NULL,
            timestamp TEXT NOT NULL
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS drift_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ext_name TEXT NOT NULL,
            drift_score INTEGER NOT NULL,
            severity TEXT NOT NULL,
            timestamp TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

def insert_record(name, score, category):
    """Inserts a new analysis record into the database."""
    conn = get_db_connection()
    timestamp = datetime.now().isoformat()
    cur = conn.cursor()
    cur.execute(
        'INSERT INTO extensions (name, score, category, timestamp) VALUES (?, ?, ?, ?)',
        (name, score, category, timestamp)
    )
    conn.commit()
    record_id = cur.lastrowid
    conn.close()
    return record_id

def get_history():
    """Retrieves all past extension analyses, ordered by most recent."""
    conn = get_db_connection()
    # Provide backward sorting so newest scans show up first
    history = conn.execute('SELECT * FROM extensions ORDER BY timestamp DESC').fetchall()
    conn.close()
    return [dict(row) for row in history]

def insert_drift_record(ext_name, drift_score, severity):
    """Inserts a new drift analysis record into the database."""
    conn = get_db_connection()
    timestamp = datetime.now().isoformat()
    cur = conn.cursor()
    cur.execute(
        'INSERT INTO drift_reports (ext_name, drift_score, severity, timestamp) VALUES (?, ?, ?, ?)',
        (ext_name, drift_score, severity, timestamp)
    )
    conn.commit()
    record_id = cur.lastrowid
    conn.close()
    return record_id

def get_drift_history():
    """Retrieves all past drift analyses, ordered by most recent."""
    conn = get_db_connection()
    history = conn.execute('SELECT * FROM drift_reports ORDER BY timestamp DESC').fetchall()
    conn.close()
    return [dict(row) for row in history]
