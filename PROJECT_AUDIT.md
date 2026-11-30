# AttendX Project Audit Report

**Date:** November 26, 2026  
**Auditor:** Senior Full-Stack Software Architect & Security Engineer  
**Repository Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`

---

## 1. Executive Summary

AttendX is a production-grade AI-powered campus attendance and management platform developed with a FastAPI asynchronous backend and a Vite React TypeScript frontend. This audit evaluates the current architecture, database schema, authentication system, and multi-tenant capabilities in preparation for integrating a dedicated **Super Admin Portal** (`superadmin-frontend/`) on port 5174 while preserving the existing campus portal on port 5173.

---

## 2. Existing Architecture Inventory

### 2.1 Backend (`backend/`)
- **Framework:** FastAPI (Python 3.12+ async with `Uvicorn`)
- **ORM & Database:** SQLAlchemy 2.0 async with `aiosqlite` and SQLite (`backend/app/attendx.db`)
- **Security & Cryptography:** 
  - Argon2id password hashing (`time_cost=2, memory_cost=19456, parallelism=1, hash_len=32`)
  - Signed JWT tokens (`HS256`, 8-hour access token lifecycle)
  - HMAC-SHA256 signed expiring QR tokens with replay prevention
  - Haversine GPS geofence verification
- **Existing Endpoints:**
  - `/api/v1/auth`: Login, Token issuance, Password change, OTP verification, Student activation
  - `/api/v1/departments`, `/courses`, `/branches`, `/subjects`, `/classrooms`, `/timetable`
  - `/api/v1/students`: Student provisioning, listing, update, status toggle, face enrollment
  - `/api/v1/teachers`: Faculty provisioning, listing, status toggle
  - `/api/v1/attendance`: Sessions, QR generation, Face verification, Manual attendance, History
  - `/api/v1/analytics`: Live dashboard statistics and aggregate calculations
  - `/api/v1/reports`, `/leave`, `/notifications`, `/settings`, `/audit`, `/ai`

### 2.2 Database Inspection (`attendx.db`)
- **Live Records:**
  - 12+ Users across `ADMIN`, `TEACHER`, `STUDENT` roles
  - Institution: **GCRG Group of Institutions** (Primary tenant)
  - Existing Departments: Engineering
  - Existing Courses: B.Tech (Computer Science & Engineering)
  - Live Timetable Entries, Lecture Sessions, Attendance Records, and Audit Logs
- **Integrity Status:**
  - Foreign key constraints active.
  - Zero corruption; verified through automated integration suites.
  - Full backup created at: `backend/app/attendx.db.backup_20261126_superadmin`.

### 2.3 Frontend (`frontend/`)
- **Framework:** React 18, Vite 5/8, TypeScript, Tailwind CSS
- **State Management & Data Fetching:** TanStack React Query + React Context (`AuthContext`)
- **Target Audience:** Campus Students, Teachers, and Institute Administrators
- **Active Port:** `http://localhost:5173` (or dev fallback 5175)
- **Status:** Complete dark-theme SaaS visual identity, responsive navigation, and role-based guards.

---

## 3. Gap Analysis for Super Admin & Multi-College SaaS

| Architectural Requirement | Current State | Required Upgrade |
| :--- | :--- | :--- |
| **Super Admin Role** | Enum contains `ADMIN`, `TEACHER`, `STUDENT`. | Add `SUPER_ADMIN = "SUPER_ADMIN"` to `UserRole`. |
| **Institution Model** | Hardcoded to single institute in config (`GCRG`). | Create `Institution` table with status, plan, limits, and slug. |
| **Multi-Tenant Scoping** | Records implicitly belong to one institute. | Add `institution_id` foreign key to `users` and `departments`. Link all existing GCRG records to `Institution ID = 1`. |
| **Super Admin API Endpoints** | Only institute-level endpoints exist. | Create dedicated `/api/v1/super-admin/*` router with `require_super_admin` RBAC. |
| **Super Admin Frontend** | Does not exist. | Create standalone `superadmin-frontend/` Vite project running on port 5174. |
| **Tenant Isolation Guard** | Single tenant backend dependencies. | Institute Admins can only query their own institution's data; Super Admin has platform-wide visibility. |

---

## 4. Safety & Compatibility Guarantees

1. **GCRG Data Preservation:** All existing users, profiles, courses, departments, timetable entries, and attendance records will remain 100% intact and linked to `Institution #1 (GCRG Group of Institutions)`.
2. **Zero Super Admin Leakage in Main Portal:** `frontend/` will contain no Super Admin buttons, links, or routes.
3. **Dedicated Portals:**
   - AttendX Campus Portal: `http://localhost:5173`
   - Super Admin Platform Portal: `http://localhost:5174`
   - Shared Backend: `http://localhost:8000`

---
*Audit Completed — Proceed to Implementation Plan.*
