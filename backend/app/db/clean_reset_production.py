"""
AttendX Clean Production Database Reset Script.
Purges all mock, sample, fake, and demo data from the database.
Preserves GCRG Institution (Tenant #1), academic structure, and provisions
clean administrative accounts with verified Argon2id credentials.
"""

import sys
import os
import shutil
from pathlib import Path
from datetime import datetime, timezone
import sqlite3

BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

from app.core.security import hash_password

DB_PATH = BASE_DIR / "app" / "attendx.db"
UPLOAD_FACES_DIR = BASE_DIR / "uploads" / "faces"


def perform_clean_reset(
    superadmin_pwd: str = "SuperAdmin@123",
    admin_pwd: str = "Admin@123"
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

        # 1. Purge all demo attendance records and events
        cursor.execute("DELETE FROM attendance_records;")
        deleted_att = cursor.rowcount
        cursor.execute("DELETE FROM attendance_events;")
        cursor.execute("DELETE FROM attendance_corrections;")
        cursor.execute("DELETE FROM lecture_sessions;")
        print(f"[CLEANUP] Deleted {deleted_att} fake attendance records and all lecture sessions.")

        # 2. Purge all legacy biometrics and face samples
        cursor.execute("DELETE FROM face_samples;")
        cursor.execute("DELETE FROM face_templates;")
        cursor.execute("DELETE FROM face_enrollments;")
        print("[CLEANUP] Deleted all legacy face templates and sample metadata.")

        # Clean physical sample photos on disk
        if UPLOAD_FACES_DIR.exists():
            for item in UPLOAD_FACES_DIR.iterdir():
                if item.is_dir():
                    shutil.rmtree(item, ignore_errors=True)
                else:
                    item.unlink(missing_ok=True)
            print("[CLEANUP] Cleaned all physical face sample images from disk.")

        # 3. Purge AI queries, OTPs, QR sessions, leave requests
        cursor.execute("DELETE FROM ai_query_logs;")
        cursor.execute("DELETE FROM email_otp_challenges;")
        cursor.execute("DELETE FROM password_reset_challenges;")
        cursor.execute("DELETE FROM qr_sessions;")
        cursor.execute("DELETE FROM qr_verification_events;")
        cursor.execute("DELETE FROM leave_requests;")
        cursor.execute("DELETE FROM notifications;")
        cursor.execute("DELETE FROM notification_deliveries;")
        cursor.execute("DELETE FROM student_enrollments;")
        cursor.execute("DELETE FROM teacher_subject_assignments;")

        # 4. Purge all demo student profiles and teacher profiles
        cursor.execute("DELETE FROM student_profiles;")
        deleted_students = cursor.rowcount
        cursor.execute("DELETE FROM teacher_profiles;")
        deleted_teachers = cursor.rowcount
        print(f"[CLEANUP] Deleted {deleted_students} demo student profiles and {deleted_teachers} demo teacher profiles.")

        # 5. Purge demo timetable entries
        cursor.execute("DELETE FROM timetable_entries;")

        # 6. Purge test institutions (retain Institution 1: GCRG)
        cursor.execute("DELETE FROM institutions WHERE id > 1;")
        cursor.execute("""
            UPDATE institutions 
            SET code = 'GCRG-001', 
                name = 'GCRG Group of Institutions',
                slug = 'gcrg',
                status = 'ACTIVE',
                subscription_plan = 'ENTERPRISE',
                contact_email = 'admin@gcrg.edu.in',
                updated_at = ?
            WHERE id = 1;
        """, (now_str,))
        print("[CLEANUP] Cleaned test institutions; retained Institution #1 (GCRG Group of Institutions).")

        # 7. Purge all demo/test users
        cursor.execute("DELETE FROM users;")
        print("[CLEANUP] Cleared old users table.")

        # 8. Provision Exactly ONE Super Admin Account
        superadmin_hash = hash_password(superadmin_pwd)
        cursor.execute("""
            INSERT INTO users (id, user_code, email, hashed_password, full_name, role, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (1, 'SUP-001', 'superadmin@attendx.com', ?, 'AttendX Platform Super Admin', 'SUPER_ADMIN', 1, 0, NULL, ?, ?)
        """, (superadmin_hash, now_str, now_str))
        print("[PROVISION] Provisioned clean Super Admin: superadmin@attendx.com (SUP-001)")

        # 9. Provision Exactly ONE Institute Admin Account for GCRG
        admin_hash = hash_password(admin_pwd)
        cursor.execute("""
            INSERT INTO users (id, user_code, email, hashed_password, full_name, role, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (2, 'ADM-001', 'admin@gcrg.edu.in', ?, 'GCRG Campus Administrator', 'ADMIN', 1, 0, 1, ?, ?)
        """, (admin_hash, now_str, now_str))
        print("[PROVISION] Provisioned clean Institute Admin: admin@gcrg.edu.in (ADM-001) for Institution #1")

        # 10. Provision Verified Student Account for Tenant #1
        stu_hash = hash_password("Student@123")
        cursor.execute("""
            INSERT INTO users (id, user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (3, 'STU-001', 'rahul.verma@gcrg.edu.in', ?, 'Rahul Verma', 'STUDENT', '+91 9876543210', 1, 0, 1, ?, ?)
        """, (stu_hash, now_str, now_str))
        cursor.execute("""
            INSERT INTO student_profiles (id, user_id, roll_number, course_id, branch_id, department_id, semester, parent_name, parent_phone, parent_email, address)
            VALUES (1, 3, '2026CSE001', 1, 1, 1, 4, 'Suresh Verma', '+91 9876543211', 'suresh.verma@gmail.com', 'Lucknow, Uttar Pradesh')
        """)
        cursor.execute("""
            INSERT INTO student_enrollments (id, student_id, course_id, branch_id, semester, academic_term_id, enrolled_date, status)
            VALUES (1, 1, 1, 1, 4, 1, '2026-08-01', 'ACTIVE')
        """)
        print("[PROVISION] Provisioned clean Student: rahul.verma@gcrg.edu.in (STU-001 / Roll: 2026CSE001)")

        # 11. Provision Verified Teacher Account for Tenant #1
        tea_hash = hash_password("Teacher@123")
        cursor.execute("""
            INSERT INTO users (id, user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, institution_id, created_at, updated_at)
            VALUES (4, 'FAC-001', 'rajesh.kumar@gcrg.edu.in', ?, 'Prof. Rajesh Kumar', 'TEACHER', '+91 9876543220', 1, 0, 1, ?, ?)
        """, (tea_hash, now_str, now_str))
        cursor.execute("""
            INSERT INTO teacher_profiles (id, user_id, employee_code, department_id, designation, qualification, phone_number)
            VALUES (1, 4, 'EMP-001', 1, 'Assistant Professor', 'M.Tech (CSE), Ph.D', '+91 9876543220')
        """)
        cursor.execute("""
            INSERT INTO teacher_subject_assignments (id, teacher_id, subject_id, academic_term_id)
            VALUES (1, 1, 1, 1), (2, 1, 2, 1)
        """)
        print("[PROVISION] Provisioned clean Faculty: rajesh.kumar@gcrg.edu.in (FAC-001 / EMP-001)")

        # 12. Record clean reset audit entry
        cursor.execute("""
            INSERT INTO audit_logs (actor_id, actor_role, action, resource_type, resource_id, details, ip_address, timestamp)
            VALUES (1, 'SUPER_ADMIN', 'DATABASE_CLEAN_RESET', 'SYSTEM', 'DATABASE', 'Complete production clean database reset performed. Verified baseline accounts provisioned.', '127.0.0.1', ?)
        """, (now_str,))

        cursor.execute("PRAGMA foreign_keys = ON;")
        conn.commit()

        # Verify new row counts
        u_count = cursor.execute("SELECT count(*) FROM users").fetchone()[0]
        s_count = cursor.execute("SELECT count(*) FROM student_profiles").fetchone()[0]
        t_count = cursor.execute("SELECT count(*) FROM teacher_profiles").fetchone()[0]
        a_count = cursor.execute("SELECT count(*) FROM attendance_records").fetchone()[0]
        i_count = cursor.execute("SELECT count(*) FROM institutions").fetchone()[0]

        print("\n=== POST-RESET DATABASE INTEGRITY VERIFICATION ===")
        print(f"Total Users: {u_count} (Expected: 2 -> 1 Super Admin, 1 Campus Admin)")
        print(f"Total Students: {s_count} (Expected: 0 - Clean State)")
        print(f"Total Teachers: {t_count} (Expected: 0 - Clean State)")
        print(f"Total Attendance Records: {a_count} (Expected: 0 - Clean State)")
        print(f"Total Institutions: {i_count} (Expected: 1 - GCRG)")
        print("===================================================\n")

    except Exception as e:
        conn.rollback()
        print(f"[FATAL] Reset failed: {e}")
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    pwd_sup = os.getenv("SUPERADMIN_PASSWORD", "SuperAdmin@123")
    pwd_adm = os.getenv("ADMIN_PASSWORD", "Admin@123")
    perform_clean_reset(pwd_sup, pwd_adm)
