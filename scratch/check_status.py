import sys
import os
from sqlalchemy import create_engine, text

# Add backend to path
sys.path.append(os.getcwd() + "/backend")

# Need to set environment variables or load .env
from dotenv import load_dotenv
load_dotenv("backend/.env")

from core.config import settings

def check_patient_status():
    db_url = os.getenv("DATABASE_URL") or settings.DATABASE_URL
    engine = create_engine(db_url)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT email, status, locked_until, failed_login_attempts FROM users WHERE email = 'patient1@gmail.com'"))
        row = result.fetchone()
        if row:
            print(f"User: {row[0]}")
            print(f"Status: {row[1]}")
            print(f"Locked Until: {row[2]}")
            print(f"Failed Attempts: {row[3]}")
        else:
            print("User not found")

if __name__ == "__main__":
    check_patient_status()
