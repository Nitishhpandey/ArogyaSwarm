import sys
import os
from sqlalchemy import create_engine, text

# Add backend to path
sys.path.append(os.getcwd() + "/backend")

# Need to set environment variables or load .env
from dotenv import load_dotenv
load_dotenv("backend/.env")

from core.config import settings

def unlock_patient():
    db_url = os.getenv("DATABASE_URL") or settings.DATABASE_URL
    engine = create_engine(db_url)
    with engine.connect() as conn:
        conn.execute(text("UPDATE users SET locked_until = NULL, failed_login_attempts = 0, status = 'active' WHERE email = 'patient1@gmail.com'"))
        conn.commit()
        print("Unlocked patient1@gmail.com and set status to active")

if __name__ == "__main__":
    unlock_patient()
