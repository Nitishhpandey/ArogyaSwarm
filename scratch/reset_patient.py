import sys
import os
from sqlalchemy import create_engine, text
import bcrypt

# Add backend to path
sys.path.append(os.getcwd() + "/backend")

# Need to set environment variables or load .env
from dotenv import load_dotenv
load_dotenv("backend/.env")

from core.config import settings

def hash_password(password: str) -> str:
    password_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode('utf-8')

def reset_patient_password():
    db_url = os.getenv("DATABASE_URL") or settings.DATABASE_URL
    engine = create_engine(db_url)
    new_hash = hash_password("Pass1234")
    with engine.connect() as conn:
        conn.execute(text("UPDATE users SET password_hash = :h WHERE email = 'patient1@gmail.com'"), {"h": new_hash})
        conn.commit()
        print("Updated password for patient1@gmail.com to Pass1234")

if __name__ == "__main__":
    reset_patient_password()
