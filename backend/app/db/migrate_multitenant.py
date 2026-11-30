import sqlite3
import os
from datetime import datetime, timezone
from app.core.security import hash_password

def run_migration():
    db_path = os.path.join(os.path.dirname(__file__), '..', 'attendx.db')
    print(f"Connecting to database at: {db_path}")
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    # 1. Create institutions table if not exists
    print("Checking 'institutions' table...")
    c.execute("""
    CREATE TABLE IF NOT EXISTS institutions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code VARCHAR(32) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(64) NOT NULL UNIQUE,
        address TEXT,
        contact_email VARCHAR(255),
        contact_phone VARCHAR(32),
        status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
        subscription_plan VARCHAR(32) NOT NULL DEFAULT 'ENTERPRISE',
        subscription_expires_at TIMESTAMP,
        max_students INTEGER NOT NULL DEFAULT 5000,
        max_teachers INTEGER NOT NULL DEFAULT 200,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS ix_institutions_code ON institutions(code)")
    c.execute("CREATE INDEX IF NOT EXISTS ix_institutions_slug ON institutions(slug)")

    # 2. Insert or verify primary institution (GCRG Group of Institutions)
    c.execute("SELECT id, name FROM institutions WHERE id = 1 OR code = 'GCRG-001'")
    existing_inst = c.fetchone()
    if not existing_inst:
        print("Inserting primary tenant: GCRG Group of Institutions...")
        now_iso = datetime.now(timezone.utc).isoformat()
        c.execute("""
        INSERT INTO institutions (id, code, name, slug, address, contact_email, contact_phone, status, subscription_plan, max_students, max_teachers, created_at, updated_at)
        VALUES (1, 'GCRG-001', 'GCRG Group of Institutions', 'gcrg', 'Lucknow, Uttar Pradesh, India', 'admin@gcrg.edu.in', '+91 522 1234567', 'ACTIVE', 'ENTERPRISE', 5000, 200, ?, ?)
        """, (now_iso, now_iso))
    else:
        print(f"Primary institution exists: {existing_inst}")

    # 3. Add institution_id to users if not exists
    c.execute("PRAGMA table_info(users)")
    user_cols = [r[1] for r in c.fetchall()]
    if 'institution_id' not in user_cols:
        print("Adding column 'institution_id' to users table...")
        c.execute("ALTER TABLE users ADD COLUMN institution_id INTEGER REFERENCES institutions(id) ON DELETE SET NULL")
        c.execute("CREATE INDEX IF NOT EXISTS ix_users_institution_id ON users(institution_id)")
        # Update existing users to GCRG (institution_id = 1)
        c.execute("UPDATE users SET institution_id = 1 WHERE institution_id IS NULL AND role != 'SUPER_ADMIN'")
        print(f"Updated {c.rowcount} users with institution_id = 1")
    else:
        print("Column 'institution_id' already present in users.")

    # 4. Add institution_id to departments if not exists
    c.execute("PRAGMA table_info(departments)")
    dept_cols = [r[1] for r in c.fetchall()]
    if 'institution_id' not in dept_cols:
        print("Adding column 'institution_id' to departments table...")
        c.execute("ALTER TABLE departments ADD COLUMN institution_id INTEGER REFERENCES institutions(id) ON DELETE SET NULL")
        c.execute("CREATE INDEX IF NOT EXISTS ix_departments_institution_id ON departments(institution_id)")
        c.execute("UPDATE departments SET institution_id = 1 WHERE institution_id IS NULL")
        print(f"Updated {c.rowcount} departments with institution_id = 1")
    else:
        print("Column 'institution_id' already present in departments.")

    # 5. Provision or verify Super Admin user
    c.execute("SELECT id, user_code, email FROM users WHERE role = 'SUPER_ADMIN' OR email = 'superadmin@attendx.com'")
    super_admin = c.fetchone()
    if not super_admin:
        print("Provisioning initial Super Admin account...")
        h = hash_password("SuperAdmin@123")
        now_iso = datetime.now(timezone.utc).isoformat()
        c.execute("""
        INSERT INTO users (user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, institution_id, created_at, updated_at)
        VALUES ('SUP-001', 'superadmin@attendx.com', ?, 'Platform Super Admin', 'SUPER_ADMIN', '+91 9999999999', 1, 0, NULL, ?, ?)
        """, (h, now_iso, now_iso))
        print("Super Admin created: SUP-001 (superadmin@attendx.com)")
    else:
        print(f"Super Admin exists: {super_admin}")

    conn.commit()
    conn.close()
    print("Migration completed successfully!")

if __name__ == '__main__':
    run_migration()
