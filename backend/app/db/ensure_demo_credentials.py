import sys
from pathlib import Path
from datetime import datetime, timezone
import sqlite3

BASE_DIR = Path(r"C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend")
sys.path.insert(0, str(BASE_DIR))
from app.core.security import hash_password

DB_PATH = BASE_DIR / "app" / "attendx.db"

def main():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    now_str = datetime.now(timezone.utc).isoformat()

    print("Connecting to DB:", DB_PATH)

    # 1. Ensure admin@gcrg.edu.in is active and hash Admin@123
    admin_hash = hash_password("Admin@123")
    cursor.execute("""
        UPDATE users 
        SET is_active = 1, institution_id = 1, hashed_password = ?
        WHERE email = 'admin@gcrg.edu.in' OR user_code = 'ADM-001'
    """, (admin_hash,))
    print(f"Updated admin@gcrg.edu.in rows: {cursor.rowcount}")

    # 2. Ensure Student: rahul.verma@gcrg.edu.in
    cursor.execute("SELECT id FROM users WHERE email = 'rahul.verma@gcrg.edu.in' OR user_code = 'STU-GCRG-001'")
    row = cursor.fetchone()
    student_hash = hash_password("Student@123")
    
    if not row:
        cursor.execute("""
            INSERT INTO users (user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, created_at, updated_at, institution_id)
            VALUES (?, ?, ?, ?, 'STUDENT', '9876543210', 1, 0, ?, ?, 1)
        """, ('STU-GCRG-001', 'rahul.verma@gcrg.edu.in', student_hash, 'Rahul Verma', now_str, now_str))
        student_user_id = cursor.lastrowid
        print(f"Created student user rahul.verma@gcrg.edu.in with ID: {student_user_id}")

        cursor.execute("""
            INSERT INTO student_profiles (user_id, roll_number, course_id, branch_id, department_id, semester, parent_name, parent_phone, parent_email, address)
            VALUES (?, 'GCRG-2026-001', 1, 1, 1, 4, 'Mr. Verma', '9876543211', 'parent@gcrg.edu.in', 'Lucknow Campus')
        """, (student_user_id,))
        print("Created student profile for Rahul Verma")
    else:
        cursor.execute("""
            UPDATE users SET hashed_password = ?, is_active = 1, institution_id = 1 WHERE id = ?
        """, (student_hash, row[0]))
        print(f"Updated existing rahul.verma user id: {row[0]}")

    # Also make sure govindkush749@gmail.com is active
    cursor.execute("UPDATE users SET is_active = 1, institution_id = 1 WHERE email = 'govindkush749@gmail.com'")

    # 3. Ensure Teacher: rajesh.kumar@gcrg.edu.in
    cursor.execute("SELECT id FROM users WHERE email = 'rajesh.kumar@gcrg.edu.in' OR user_code = 'TCH-GCRG-001'")
    row_t = cursor.fetchone()
    teacher_hash = hash_password("Teacher@123")

    if not row_t:
        cursor.execute("""
            INSERT INTO users (user_code, email, hashed_password, full_name, role, phone_number, is_active, must_change_password, created_at, updated_at, institution_id)
            VALUES (?, ?, ?, ?, 'TEACHER', '9876543220', 1, 0, ?, ?, 1)
        """, ('TCH-GCRG-001', 'rajesh.kumar@gcrg.edu.in', teacher_hash, 'Dr. Rajesh Kumar', now_str, now_str))
        teacher_user_id = cursor.lastrowid
        print(f"Created teacher user rajesh.kumar@gcrg.edu.in with ID: {teacher_user_id}")

        cursor.execute("""
            INSERT INTO teacher_profiles (user_id, employee_code, department_id, designation, qualification, phone_number)
            VALUES (?, 'EMP-GCRG-001', 1, 'Associate Professor', 'Ph.D. Computer Science', '9876543220')
        """, (teacher_user_id,))
        print("Created teacher profile for Dr. Rajesh Kumar")
    else:
        cursor.execute("""
            UPDATE users SET hashed_password = ?, is_active = 1, institution_id = 1 WHERE id = ?
        """, (teacher_hash, row_t[0]))
        print(f"Updated existing rajesh.kumar user id: {row_t[0]}")

    # Also make sure govindkush@gmail.com is active
    cursor.execute("UPDATE users SET is_active = 1, institution_id = 1 WHERE email = 'govindkush@gmail.com'")

    conn.commit()
    conn.close()
    print("ALL DEMO CREDENTIALS SUCCESSFULLY PROVISIONED!")

if __name__ == "__main__":
    main()
