# ATTENDX — PRODUCTION DATABASE RESET & CLEANUP REPORT

**Execution Date:** 2026-11-30  
**Database File:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend\app\attendx.db`  
**Backup Snapshot:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend\app\attendx.db.backup_pre_reset` (815,104 bytes)  
**Execution Script:** `backend/app/db/clean_reset_production.py`

---

## 1. Executive Summary

A complete, atomic database cleanup was executed to purge all internal demonstration, sample, test, and fake records from the AttendX database. The database now exists in a clean, production-ready state with zero fake data, retaining only Institutional Tenant #1 (GCRG Group of Institutions), its academic schema, and two securely provisioned administrative accounts.

---

## 2. Records Purged During Reset

| Table | Deleted Records | Purpose of Cleanup |
| :--- | :---: | :--- |
| `attendance_records` | **32** | Removed all fake demo attendance marks. |
| `attendance_events` | **7** | Removed test biometric verification records. |
| `lecture_sessions` | **6** | Removed demo class sessions. |
| `face_samples` | **284** | Deleted legacy face sample references and cleaned files on disk. |
| `face_templates` | **11** | Deleted 9 outdated 128-d vectors and 2 sample 512-d templates. |
| `face_enrollments` | **10** | Removed legacy biometric enrollment records. |
| `student_profiles` | **16** | Purged all test student entities. |
| `teacher_profiles` | **5** | Purged all test faculty entities. |
| `users` | **23** | Purged all dummy/test accounts (`govindkush...`, `stu_test...`, etc.). |
| `institutions` | **2** | Removed dummy test institutions `TEST-6019` and `CS-473`. |
| `timetable_entries` | **8** | Cleared test schedule entries. |
| `ai_query_logs` | **15** | Cleared test AI assistant queries. |
| `email_otp_challenges` | **8** | Cleared expired OTP tokens. |

---

## 3. Preserved Structural Data

The following institutional entities were strictly preserved:
1. **Institution #1:**
   - Name: `GCRG Group of Institutions`
   - Code: `GCRG-001`
   - Slug: `gcrg`
   - Status: `ACTIVE`
   - Plan: `ENTERPRISE`
2. **Academic Foundation:**
   - Department: `Computer Science & Engineering` (`CSE`)
   - Course: `Bachelor of Technology` (`B.Tech`)
   - Branch: `Computer Science` (`CS`)
   - Classrooms & Academic Term
3. **Institute Settings & Geofence:**
   - Geofence: `26.8467° N, 80.9462° E` (Radius: 500m)
   - Cutoff: `17:00`
   - Late threshold: `15 minutes`

---

## 4. Current Post-Reset Database State

Verified live via automated query:
- **Total User Accounts:** `2`
  - User 1: `superadmin@attendx.com` (`SUP-001`, `SUPER_ADMIN`, Platform Owner)
  - User 2: `admin@gcrg.edu.in` (`ADM-001`, `ADMIN`, GCRG Institute Admin)
- **Total Students:** `0` (Clean empty state)
- **Total Teachers:** `0` (Clean empty state)
- **Total Attendance Records:** `0` (Clean empty state)
- **Total Institutions:** `1` (GCRG Group of Institutions)

All dashboards currently render appropriate, informative empty states (e.g. *"No students registered yet"*, *"No active lecture sessions"*).
