"""
AttendX Initial Campus Users Provisioning Script.
Provisions one verified Teacher and one verified Student account for GCRG Group of Institutions (Tenant #1)
with cryptographic Argon2id password hashes and complete academic profile associations.
"""

import sys
import os
from pathlib import Path
from datetime import datetime, timezone
import sqlite3

BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

from app.core.security import hash_password

DB_PATH = BASE_DIR / "app" / "attendx.db"

def provision_campus_users(
    student_pwd: str = "Student@123",
    teacher_pwd: str = "Teacher@123"
):
    print(f"Connecting to database: {DB_PATH}")
    if not DB_PATH.exists():
        print(f"[ERROR] Database file not found at {DB_PATH}")
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    now_str = datetime.now(timezone.utc).isoformat()

    try:
        cursor.execute("PRAGMA foreign_keys = OFF;")

        # Ensure GCRG institution exists
        inst = cursor.execute("SELECT id FROM institutions WHERE id = 1").fetchone()
        if not inst:
            print("[ERROR] Institution #1 (GCRG) does not exist!")
            sys.exit(1)

        # 1. Provision Student User
        stu_hash = hash_password(student_pwd)
        cursor.execute("""
            INSERT OR REPLACE INTO users (id, user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (3, 'STU-001', 'rahul.verma@gcrg.edu.in', ?, 'Rahul Verma', 'STUDENT', '+91 9876543210', 1, 0, 1, ?, ?)
        """, (stu_hash, now_str, now_str))

        # Student Profile
        cursor.execute("""
            INSERT OR REPLACE INTO student_profiles (id, user_id, roll_number, course_id, branch_id, department_id, semester, parent_name, parent_phone, parent_email, address)
            VALUES (1, 3, '2026CSE001', 1, 1, 1, 4, 'Suresh Verma', '+91 9876543211', 'suresh.verma@gmail.com', 'Lucknow, Uttar Pradesh')
        """)

        # Student Enrollment
        cursor.execute("""
            INSERT OR REPLACE INTO student_enrollments (id, student_id, course_id, branch_id, semester, academic_term_id, enrolled_date, status)
            VALUES (1, 1, 1, 1, 4, 1, '2026-08-01', 'ACTIVE')
        """)
        print("[SUCCESS] Provisioned Student: rahul.verma@gcrg.edu.in (STU-001 / Roll: 2026CSE001)")

        # 2. Provision Teacher User
        tea_hash = hash_password(teacher_pwd)
        cursor.execute("""
            INSERT OR REPLACE INTO users (id, user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (4, 'FAC-001', 'rajesh.kumar@gcrg.edu.in', ?, 'Prof. Rajesh Kumar', 'TEACHER', '+91 9876543220', 1, 0, 1, ?, ?)
        """, (tea_hash, now_str, now_str))

        # Teacher Profile
        cursor.execute("""
            INSERT OR REPLACE INTO teacher_profiles (id, user_id, employee_code, department_id, designation, qualification, phone_number)
            VALUES (1, 4, 'EMP-001', 1, 'Assistant Professor', 'M.Tech (CSE), Ph.D', '+91 9876543220')
        """)

        # Teacher Subject Assignments
        cursor.execute("""
            INSERT OR REPLACE INTO teacher_subject_assignments (id, teacher_id, subject_id, academic_term_id)
            VALUES (1, 1, 1, 1)
        """)
        cursor.execute("""
            INSERT OR REPLACE INTO teacher_subject_assignments (id, teacher_id, subject_id, academic_term_id)
            VALUES (2, 1, 2, 1)
        """)
        print("[SUCCESS] Provisioned Faculty: rajesh.kumar@gcrg.edu.in (FAC-001 / EMP-001)")

        # 3. Provision Timetable Entries for classes
        cursor.execute("DELETE FROM timetable_entries WHERE teacher_id = 1;")
        timetable_data = [
            (0, '09:00:00', '10:00:00', 1, 1, 1, 1, 1, 4, 1, 1),
            (0, '10:00:00', '11:00:00', 2, 1, 2, 1, 1, 4, 1, 1),
            (1, '09:00:00', '10:00:00', 1, 1, 1, 1, 1, 4, 1, 1),
            (2, '11:00:00', '12:00:00', 2, 1, 2, 1, 1, 4, 1, 1),
            (3, '09:00:00', '10:00:00', 1, 1, 1, 1, 1, 4, 1, 1),
            (4, '10:00:00', '11:00:00', 2, 1, 2, 1, 1, 4, 1, 1),
        ]
        cursor.executemany("""
            INSERT INTO timetable_entries (weekday, start_time, end_time, subject_id, teacher_id, classroom_id, course_id, branch_id, semester, academic_term_id, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, timetable_data)
        print(f"[SUCCESS] Provisioned {len(timetable_data)} timetable entries.")

        cursor.execute("PRAGMA foreign_keys = ON;")
        conn.commit()

        # Audit entry
        cursor.execute("""
            INSERT INTO audit_logs (actor_id, actor_role, action, resource_type, resource_id, details, ip_address, timestamp)
            VALUES (1, 'SUPER_ADMIN', 'PROVISION_CAMPUS_USERS', 'USER', '3,4', 'Initial verified Student and Teacher accounts provisioned for Tenant #1.', '127.0.0.1', ?)
        """, (now_str,))
        conn.commit()

        # Print summary
        users = cursor.execute("SELECT id, user_code, email, role, is_active FROM users ORDER BY id").fetchall()
        print("\n=== CURRENT USERS IN DATABASE ===")
        for u in users:
            print(f"ID {u[0]} | Code: {u[1]:<8} | Role: {u[3]:<12} | Active: {u[4]} | Email: {u[2]}")
        print("=================================\n")

    except Exception as e:
        conn.rollback()
        print(f"[ERROR] Provisioning failed: {e}")
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    student_pwd = os.getenv("STUDENT_PASSWORD", "Student@123")
    teacher_pwd = os.getenv("TEACHER_PASSWORD", "Teacher@123")
    provision_campus_users(student_pwd, teacher_pwd)
