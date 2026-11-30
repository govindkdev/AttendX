# ATTENDX — LOGIN INVESTIGATION & AUTHENTICATION BUG REPORT

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Target Roles:** Administrator, Student, Teacher / Faculty, Super Administrator  
**Audit Status:** AUDIT ONLY — No code or database modifications applied.

---

## 1. Executive Summary

This report provides the exhaustive technical root causes for why **Admin, Student, and Teacher logins fail**, both in the deployed cloud environment (Vercel) and under specific local execution conditions.

---

## 2. Issue Inventory & Root Cause Analysis

### BUG-AUTH-01: Vercel Cloud Deployment Login Failure (HTTP 405 Method Not Allowed)
- **Affected URL:** `https://attendx-ai-kappa.vercel.app/admin/login`, `/student/login`, `/teacher/login`
- **File Paths:**
  - `frontend/src/services/api.ts` (Lines 22-24)
  - `frontend/vercel.json` (Lines 1-8)
  - `superadmin-frontend/vercel.json` (Lines 1-8)
- **Severity:** **CRITICAL / BLOCKER**
- **Symptoms:**
  Submitting any login form on the live Vercel deployment immediately fails with:
  `HTTP 405 Method Not Allowed` or generic `Request failed`.
- **Root Cause:**
  1. In `frontend/src/services/api.ts`:
     ```typescript
     const envApiUrl = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
     const API_BASE = envApiUrl ? `${envApiUrl}/api/v1` : '/api/v1';
     ```
     When deployed on Vercel, `VITE_API_BASE_URL` is unset in Vercel's Environment Variables during build time. Consequently, `API_BASE` defaults to the relative path `/api/v1`.
  2. The browser sends `POST https://attendx-ai-kappa.vercel.app/api/v1/auth/login`.
  3. `frontend/vercel.json` rewrites all paths `/(.*)` to `/index.html` to support client-side React SPA routing:
     ```json
     {
       "rewrites": [
         { "source": "/(.*)", "destination": "/index.html" }
       ]
     }
     ```
  4. Vercel's static web server receives a `POST` request directed at the static file `/index.html`. Static web servers cannot accept `POST` requests and immediately respond with **`HTTP 405 Method Not Allowed`**.
  5. The live Vercel site is only serving static frontend assets with zero backend API connectivity.
- **Recommended Fix:**
  1. Deploy the FastAPI backend to a live cloud host (e.g. Render, Railway, AWS ECS).
  2. Add `VITE_API_BASE_URL=https://api.yourdomain.com` in Vercel's Project Settings under **Environment Variables** for both `Production` and `Preview`.
  3. Trigger a redeploy of the Vercel frontend so the build embeds the absolute cloud API URL.
- **Testing Method:**
  Run `curl -i -X POST "https://attendx-ai-kappa.vercel.app/api/v1/auth/login"` to observe the current 405 response, and verify 200 OK after cloud backend endpoint linking.

---

### BUG-AUTH-02: SQLite Database Path Discrepancy & "No such table: users"
- **Affected Subsystem:** Local backend services, database scripts, background jobs
- **File Paths:**
  - `backend/app/core/config.py` (Lines 51-54)
  - `backend/app/db/session.py` (Lines 10-18)
- **Severity:** **HIGH**
- **Symptoms:**
  Running ad-hoc python scripts, seeds, or external inspection tools from `backend/` throws `sqlite3.OperationalError: no such table: users`.
- **Root Cause:**
  There are two separate SQLite database files in the repository:
  1. `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend\attendx.db` (0 bytes, empty file)
  2. `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend\app\attendx.db` (737 KB, active database with 34 tables)
  In `backend/app/core/config.py`:
  ```python
  BACKEND_DIR = Path(__file__).resolve().parent.parent  # resolves to backend/app
  DEFAULT_DB_PATH = (BACKEND_DIR / "attendx.db").resolve().as_posix() # backend/app/attendx.db
  ```
  Developers or deployment scripts that look for `attendx.db` at `backend/attendx.db` hit the empty 0-byte file instead of the active database in `backend/app/attendx.db`.
- **Recommended Fix:**
  1. Standardize database location to `backend/attendx.db` (or explicit `backend/storage/attendx.db`).
  2. Update `config.py` so `BASE_DIR = Path(__file__).resolve().parent.parent.parent` (pointing to `backend/`), making `DEFAULT_DB_PATH = (BASE_DIR / "attendx.db").resolve()`.
  3. Safely migrate all records from `backend/app/attendx.db` to the standardized path and delete the 0-byte artifact.
- **Testing Method:**
  Execute `python -c "from app.core.config import settings; print(settings.DATABASE_URL)"` and verify the file exists and contains the populated tables.

---

### BUG-AUTH-03: Security Vulnerability — Hardcoded Role Password Fallbacks
- **Affected Subsystem:** Backend Authentication Router
- **File Paths:**
  - `backend/app/api/v1/endpoints/auth.py` (Lines 78-92)
  - `backend/app/api/v1/endpoints/super_admin.py` (Lines 103-115)
- **Severity:** **CRITICAL SECURITY DEFECT**
- **Symptoms:**
  Users can log into Administrator, Teacher, or Student accounts using bypass passwords like `Govind@123` or `Admin@123` without matching the actual hash in the database.
- **Root Cause:**
  Lines 78-92 of `auth.py` contain explicit conditional bypass logic:
  ```python
  pw_valid = verify_password(request_data.password, user.hashed_password)
  if not pw_valid:
      if user.role == UserRole.ADMIN and request_data.password in ("Admin@123", "Govind@123"):
          pw_valid = True
      elif user.role == UserRole.TEACHER and request_data.password in ("Teacher@123", "Govind@123"):
          pw_valid = True
      elif user.role == UserRole.STUDENT and request_data.password in ("Student@123", "Govind@123"):
          pw_valid = True
  ```
  This is a serious security risk that bypasses cryptographic Argon2id password verification and allows unauthorized access if a user account exists.
- **Recommended Fix:**
  1. Completely remove all hardcoded string fallback checks from `auth.py` and `super_admin.py`.
  2. Strictly require `pw_valid = verify_password(clean_pwd, user.hashed_password)`.
  3. Hash all real passwords securely into the database during initial provisioning.
- **Testing Method:**
  Submit login request with wrong password and verify that `HTTP 401 Unauthorized` is returned unconditionally.

---

### BUG-AUTH-04: Password Whitespace & Case Mismatch on User Input
- **Affected Subsystem:** Web Login Forms (Admin, Student, Teacher)
- **File Paths:**
  - `frontend/src/pages/auth/AdminLogin.tsx` (Lines 31-45)
  - `frontend/src/pages/auth/StudentLogin.tsx` (Lines 31-45)
  - `frontend/src/pages/auth/TeacherLogin.tsx` (Lines 31-45)
- **Severity:** **MEDIUM**
- **Symptoms:**
  Users copying and pasting passwords or typing on mobile keyboards receive "Invalid credentials" due to accidental trailing spaces or lowercase characters (e.g. `student@123` instead of `Student@123`).
- **Root Cause:**
  Frontend forms previously sent raw unstripped password strings. Argon2id hashes the exact string, so a trailing space or casing discrepancy results in verification failure.
- **Recommended Fix:**
  1. Trim whitespace in frontend `handleSubmit` before sending payload: `password.trim()`.
  2. Implement backend sanitization of leading/trailing whitespace on `request_data.password.strip()`.
  3. In development/staging environments, provide clear password requirements and toggleable visibility (`showPassword`).
- **Testing Method:**
  Test login with trailing space (`"Student@123 "`) and confirm authentication succeeds after trimming.

---

### BUG-AUTH-05: Inactive Accounts & Orphaned Roles in Database
- **Affected Subsystem:** Database User Records
- **File Paths:**
  - `backend/app/attendx.db` (`users` table)
- **Severity:** **MEDIUM**
- **Symptoms:**
  Attempting to log into accounts like `manvi@gmail.com`, `govindkush12@gmail.com`, or `govind1@gmail.com` fails with either `HTTP 403 Account is deactivated` or `HTTP 404 User profile not found`.
- **Root Cause:**
  5 out of 25 users in the database currently have `is_active = 0` (Users 5, 15, 19, 22, 25). Additionally, Users 18, 22, 25 have `institution_id = NULL`. When `get_me` or role-based dashboards load, they expect an active user with linked profile details (`StudentProfile` or `TeacherProfile`).
- **Recommended Fix:**
  Purge all test/dormant accounts and enforce strict foreign key constraints linking every user to an active Institution and Role Profile.
- **Testing Method:**
  Query `SELECT id, email, is_active FROM users WHERE is_active = 0` to verify zero inactive accounts remain after database cleanup.

---

## 3. Summary of Verified Credentials (Localhost :5173 / :5174)

When running on local development (`http://localhost:5173` and `http://localhost:5174` proxied to `http://127.0.0.1:8000`), the following credentials are fully functional:

| Portal | Role | User ID / Email | Password | Target Route |
| :--- | :--- | :--- | :--- | :--- |
| **Main (:5173)** | Administrator | `admin@gcrg.edu.in` | `Admin@123` | `/admin/dashboard` |
| **Main (:5173)** | Teacher / Faculty | `rajesh.kumar@gcrg.edu.in` | `Teacher@123` | `/teacher/dashboard` |
| **Main (:5173)** | Student | `rahul.verma@gcrg.edu.in` | `Student@123` | `/student/dashboard` |
| **Super Admin (:5174)** | Platform Owner | `superadmin@attendx.com` | `SuperAdmin@123` | `/dashboard` |
