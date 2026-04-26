#!/usr/bin/env python3
"""
Authentication Schema Migration Script
Applies auth_schema.sql to the database
"""

import os
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent))

from sqlalchemy import create_engine, text
from core.config import settings


def run_migration():
    """Run authentication schema migration"""

    print("🔄 Starting authentication schema migration...")

    # Create database engine
    engine = create_engine(settings.DATABASE_URL)

    # Read auth schema SQL file
    schema_path = Path(__file__).parent.parent.parent / "database" / "auth_schema.sql"

    if not schema_path.exists():
        print(f"❌ Error: Schema file not found at {schema_path}")
        return False

    print(f"📄 Reading schema from: {schema_path}")

    with open(schema_path, 'r') as f:
        sql = f.read()

    # Split SQL into statements (basic split by semicolon)
    statements = [stmt.strip() for stmt in sql.split(';') if stmt.strip()]

    # Execute each statement
    success_count = 0
    error_count = 0

    with engine.connect() as conn:
        for i, statement in enumerate(statements, 1):
            # Skip comments
            if statement.startswith('--') or statement.startswith('/*'):
                continue

            try:
                conn.execute(text(statement))
                conn.commit()
                success_count += 1

                # Print progress
                if i % 10 == 0:
                    print(f"  ⏳ Executed {i}/{len(statements)} statements...")

            except Exception as e:
                error_text = str(e)

                # Ignore "already exists" errors
                if "already exists" in error_text.lower() or "duplicate" in error_text.lower():
                    print(f"  ⚠️  Skipped (already exists): {statement[:50]}...")
                    success_count += 1
                else:
                    print(f"  ❌ Error executing statement {i}:")
                    print(f"     {statement[:100]}...")
                    print(f"     Error: {error_text[:200]}")
                    error_count += 1

    print(f"\n✅ Migration complete!")
    print(f"   Success: {success_count} statements")
    print(f"   Errors: {error_count} statements")
    print(f"   Total: {len(statements)} statements")

    return error_count == 0


if __name__ == "__main__":
    print("=" * 60)
    print("  AUTHENTICATION SCHEMA MIGRATION")
    print("=" * 60)
    print()

    success = run_migration()

    if success:
        print("\n✅ All tables, triggers, and views created successfully!")
        print("\n🔐 Your authentication system is ready to use.")
        print("\nNext steps:")
        print("  1. Restart your backend server")
        print("  2. Test registration: POST /api/v1/auth/register")
        print("  3. Test login: POST /api/v1/auth/login")
    else:
        print("\n⚠️  Migration completed with some errors.")
        print("   Check the logs above for details.")

    sys.exit(0 if success else 1)
