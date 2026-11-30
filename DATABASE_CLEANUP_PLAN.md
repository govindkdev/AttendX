# ATTENDX — DATABASE AUDIT & PRODUCTION CLEANUP PLAN

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Current Database:** SQLite at `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend\app\attendx.db`  
**Target Production Database:** PostgreSQL (Managed instance on Render, Supabase, or AWS RDS)  
**Audit Status:** AUDIT ONLY — Zero destructive actions applied.

---

## 1. Inventory of Current Database

The active database `backend/app/attendx.db` contains **34 tables** with the following table breakdown and row counts:

| Category | Table Name | Columns | Current Row Count | Classification |
| :--- | :--- | :---: | :---: | :--- |
| **Tenancy** | `institutions` | 14 | 3 | Keep Institution 1 (GCRG), Purge Test Inst 2 & 3 |
| **Authentication** | `users` | 13 | 25 | **Purge 24 demo/test accounts**; Keep 1 Admin |
| **Academic** | `departments` | 7 | 1 | Keep (Core structure) |
| **Academic** | `courses` | 7 | 1 | Keep (B.Tech) |
| **Academic** | `branches` | 5 | 1 | Keep (CSE) |
| **Academic** | `academic_terms` | 5 | 1 | Keep (Current term) |
| **Academic** | `semesters` | 4 | 0 | Empty table |
| **Academic** | `classrooms` | 6 | 2 | Keep |
| **Academic** | `subjects` | 9 | 2 | Keep (Core subjects) |
| **Academic** | `timetable_entries` | 12 | 8 | Purge or reset per new semester |
| **Profiles** | `student_profiles` | 12 | 15 | **Purge all 15 test student profiles** |
| **Profiles** | `teacher_profiles` | 8 | 5 | **Purge all 5 test teacher profiles** |
| **Biometrics** | `face_enrollments` | 6 | 10 | **Purge all 10 legacy enrollments** |
| **Biometrics** | `face_templates` | 7 | 11 | **Purge all 11 outdated/mixed templates** |
| **Biometrics** | `face_samples` | 5 | 284 | **Purge sample references and disk files** |
| **Attendance** | `lecture_sessions` | 10 | 6 | **Purge old demo lecture sessions** |
| **Attendance** | `attendance_records` | 8 | 32 | **Purge all 32 demo attendance records** |
| **Attendance** | `attendance_events` | 7 | 7 | **Purge demo verification events** |
| **Attendance** | `attendance_corrections`| 7 | 0 | Clean |
| **Security/Audit** | `audit_logs` | 9 | 250 | Archive or reset for clean production start |
| **Security/Audit** | `email_otp_challenges` | 7 | 8 | Purge expired tokens |
| **Settings** | `institute_settings` | 10 | 1 | Keep (Essential configuration) |
| **Settings** | `geofence_settings` | 8 | 1 | Keep (Campus GPS coordinates) |
| **AI Logs** | `ai_query_logs` | 6 | 15 | Purge test assistant logs |
| **Other** | `leave_requests` | 10 | 0 | Clean |
| **Other** | `qr_sessions` | 7 | 0 | Clean |
| **Other** | `qr_verification_events`| 6 | 0 | Clean |
| **Other** | `notifications` | 7 | 0 | Clean |
| **Other** | `notification_deliveries`| 7 | 0 | Clean |
| **Other** | `password_reset_challenges`| 6 | 0 | Clean |
| **Other** | `student_enrollments` | 8 | 0 | Clean |
| **Other** | `teacher_subject_assignments`| 4 | 0 | Clean |
| **Other** | `background_jobs` | 8 | 0 | Clean |
| **Migrations** | `alembic_version` | 0 | 0 | **MISSING** (No migration tracking!) |

---

## 2. Identified Unnecessary / Fake / Demo Data to Purge

### A. Demo Users (24 Accounts to Purge)
- `govindkush749@gmail.com` (`STU-2026-0001`)
- `govindkush@gmail.com` (`TCH-2026-0001`)
- `govindkus9@gmail.com` (`TCH-2026-0002`)
- `govindkush12@gmail.com` (`TCH-2026-0003`, inactive)
- `govindkush79@gmail.com` through `govindkush7@gmail.com` (10 test student accounts)
- `stu_test_3992@example.com`
- `tch_test_3992@example.com`
- `dean6019@apex.edu` (Test university admin)
- `govindkush112@gmail.com` (Duplicate admin)
- `govind@gmail.com` (Duplicate admin)
- `govindkush49@gmail.com` (Orphaned student)
- `govind1@gmail.com` (Orphaned student)
- `rahul.verma@gcrg.edu.in` (Demo student)
- `rajesh.kumar@gcrg.edu.in` (Demo teacher)

### B. Obsolete Biometric Records
- All 11 `face_templates` (including 9 legacy 128-d templates that corrupt 1:N matching).
- All 284 `face_samples` and the physical files stored in `backend/uploads/faces/`.
- All 10 `face_enrollments`.

### C. Demo Attendance & Activity Records
- All 32 `attendance_records` (seeded mock records).
- All 6 `lecture_sessions`.
- All 7 `attendance_events`.
- All 15 `ai_query_logs`.
- All 8 expired `email_otp_challenges`.

---

## 3. Retained Essential Structural Data

The following core structure will be strictly preserved or initialized for Institutional Tenant #1 (GCRG):

1. **Institution Record:**
   - Name: `GCRG Group of Institutions`
   - Code: `GCRG-001`
   - Slug: `gcrg`
   - Status: `ACTIVE`
   - Subscription: `ENTERPRISE`
2. **Institute Settings:**
   - Address: `Lucknow, Uttar Pradesh, India`
   - Late threshold: `15 minutes`
   - Daily cutoff: `17:00`
3. **Campus Geofence:**
   - Latitude: `26.8467`
   - Longitude: `80.9462`
   - Radius: `500 meters`
4. **Academic Foundation:**
   - Department: `Computer Science & Engineering` (Code: `CSE`)
   - Course: `Bachelor of Technology` (Code: `B.TECH`)
   - Branch: `Computer Science` (Code: `CS`)

---

## 4. Phase-by-Phase Cleanup & Migration Procedure

```
┌───────────────────────────┐     ┌───────────────────────────┐     ┌───────────────────────────┐
│ Phase 1: Full Backup      │────▶│ Phase 2: Schema Migration │────▶│ Phase 3: Selective Purge  │
│ (SQLite copy + Photo zip) │     │ (Alembic baseline setup)  │     │ (Wipe test data safely)   │
└───────────────────────────┘     └───────────────────────────┘     └─────────────┬─────────────┘
                                                                                  │
                                                                                  ▼
┌───────────────────────────┐     ┌───────────────────────────┐     ┌───────────────────────────┐
│ Phase 6: Production Ready │◀────│ Phase 5: Verification     │◀────│ Phase 4: Single Admin     │
│ (PostgreSQL transition)   │     │ (Zero-demo data integrity)│     │ (Secure provisioning CLI) │
└───────────────────────────┘     └───────────────────────────┘     └───────────────────────────┘
```

### Phase 1: Pre-Cleanup Cryptographic Backup
Before executing any cleanup commands:
1. Copy `backend/app/attendx.db` to `backend/app/attendx.db.backup.<timestamp>`.
2. Create a zip archive of `backend/uploads/faces/`.
3. Compute SHA-256 checksum of the backup database for verification.

### Phase 2: Alembic Baseline Initialization
1. Generate an initial Alembic migration (`alembic revision --autogenerate -m "001_initial_schema"`).
2. Ensure full dual-engine compatibility (PostgreSQL `postgresql+asyncpg://` and SQLite `sqlite+aiosqlite:///`).
3. Stamp the database (`alembic stamp head`) so `alembic_version` is tracked.

### Phase 3: Atomic Data Purge Script
Execute a dedicated backend migration script (`app/db/clean_production_db.py`) inside an atomic transaction:
```sql
DELETE FROM attendance_records;
DELETE FROM attendance_events;
DELETE FROM lecture_sessions;
DELETE FROM face_samples;
DELETE FROM face_templates;
DELETE FROM face_enrollments;
DELETE FROM ai_query_logs;
DELETE FROM email_otp_challenges;
DELETE FROM student_profiles;
DELETE FROM teacher_profiles;
DELETE FROM users WHERE user_code != 'ADM-001' AND email != 'admin@gcrg.edu.in';
DELETE FROM institutions WHERE id > 1;
```

### Phase 4: Single Administrator Account Provisioning
Provision exactly **one** administrator account using the secure backend CLI:
- Identifier: `ADM-001`
- Email: `admin@gcrg.edu.in`
- Role: `ADMIN`
- Institution: `1` (GCRG Group of Institutions)
- Password: Generated securely via environment variable or hidden CLI prompt (no hardcoding).
- Must Change Password: `True` (enforced on first login).

### Phase 5: Production PostgreSQL Migration
When deploying to Render/PostgreSQL:
1. Set `DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/attendx_db` in `.env`.
2. Run `alembic upgrade head` to construct clean tables on PostgreSQL.
3. Run `python -m app.cli.provision_admin` to create the initial production administrator.
