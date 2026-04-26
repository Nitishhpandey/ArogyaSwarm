import sys
import os
from sqlalchemy import create_engine, text

# Add backend to path
sys.path.append(os.getcwd() + "/backend")

# Need to set environment variables or load .env
from dotenv import load_dotenv
load_dotenv("backend/.env")

from core.config import settings

def check_users():
    # Use DATABASE_URL from environment or settings
    db_url = os.getenv("DATABASE_URL") or settings.DATABASE_URL
    engine = create_engine(db_url)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT email, phone, role FROM users"))
        print("\nExisting users in DB:")
        for row in result:
            print(f"- Email: {row[0]}, Phone: {row[1]}, Role: {row[2]}")

if __name__ == "__main__":
    check_users()
