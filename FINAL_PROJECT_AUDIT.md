# ATTENDX — FINAL PROJECT AUDIT & SYSTEM INVESTIGATION REPORT

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Audit Timestamp:** 2026-11-30  
**Audit Scope:** Full-Stack Architecture, Dual Frontend Portals, Shared FastAPI Backend, Authentication & Token Flows, Database Schema & Records, Biometric Face Recognition Pipeline, Multi-Tenancy Data Isolation, and Cloud Deployment Readiness.  
**Mode:** AUDIT ONLY — Zero code or database modifications applied.

---

## 1. Executive Summary & Architecture Topology

AttendX is an enterprise AI-powered biometric attendance and institutional resource planning (ERP) system designed around a multi-tenant SaaS architecture.

```
                                  ┌────────────────────────────────────────┐
                                  │   Super Admin Portal (Vite :5174)      │
                                  │   Folder: superadmin-frontend/         │
                                  │   Role: Platform Owner / Super Admin   │
                                  └───────────────────┬────────────────────┘
                                                      │ (JWT Bearer / CORS)
                                                      ▼
┌──────────────────────────────────────┐     ┌───────────────────────────────────┐
│     Main Campus Portal (Vite :5173)  │────▶│    Shared FastAPI Backend (:8000) │
│     Folder: frontend/                │     │    Folder: backend/               │
│     Role: Admin, Teacher, Student    │     │    Router: /api/v1                │
└──────────────────────────────────────┘     └─────────────────┬─────────────────┘
                                                               │
                                                               ▼
                                             ┌───────────────────────────────────┐
                                             │     Database (SQLAlchemy 2.0)     │
                                             │  Local: SQLite (attendx.db)       │
                                             │  Target: Managed PostgreSQL       │
                                             └───────────────────────────────────┘
```

### Portal Separation Compliance:
1. **Main Campus Portal (`frontend/`)**: Configured on port `5173`. Handles Students, Teachers, and Institute Admins. Zero Super Admin UI or route imports.
2. **Super Admin Platform Portal (`superadmin-frontend/`)**: Completely isolated in its own folder on port `5174`. Has dedicated routes, layouts, API service layer, and dark neon styling.
3. **Shared Backend (`backend/`)**: Single FastAPI application on port `8000` servicing both frontends through `/api/v1` and `/api/v1/super-admin` namespaces.

---

## 2. Overall Health & Security Scorecard

| Subsystem | Audit Status | Risk Level | Primary Root Cause |
| :--- | :---: | :---: | :--- |
| **Authentication (Admin/Student/Teacher)** | **FAILING ON CLOUD** | **CRITICAL** | Vercel production frontend has no cloud backend; local path ambiguity; hardcoded password bypasses in code. |
| **Face Recognition & Biometrics** | **HIGH FALSE ACCEPTANCE** | **CRITICAL** | 0.48 cosine threshold is far too loose for ArcFace; `max()` score over 6 exemplars; PAD model path broken; mixed 128-d vs 512-d templates. |
| **Database Integrity & Cleanliness** | **NEEDS CLEANUP** | **HIGH** | 24 legacy/demo test users, 32 fake/test attendance records, 0 Alembic version tracking, SQLite path confusion (`backend/` vs `backend/app/`). |
| **Multi-Tenancy Isolation** | **PARTIAL** | **MEDIUM** | Institution context derived in some endpoints but global queries in analytics lack tenant filtering. |
| **Production Cloud Deployment** | **NOT READY** | **CRITICAL** | `requirements.txt` is missing `insightface` and `onnxruntime`; ephemeral file storage; cold-boot model memory limits. |

---

## 3. High-Priority Investigation Findings

### 3.1 Login Failures (Admin, Student, Teacher)
- **Production (Vercel)**: `https://attendx-ai-kappa.vercel.app/` sends `POST /api/v1/auth/login` to Vercel itself because `VITE_API_BASE_URL` is unset at build time. `vercel.json` rewrites all requests to `/index.html`, throwing `HTTP 405 Method Not Allowed`.
- **Localhost Database Ambiguity**: Two database files exist: `backend/attendx.db` (0 bytes, empty) and `backend/app/attendx.db` (737 KB, active). Running scripts or tools from `backend/` without specifying `app/attendx.db` throws `no such table: users`.
- **Credential & Casing Discrepancies**: Manual typing mismatches (e.g. typing 10 characters instead of 11 for `Student@123`, or lowercase `student@123`) were previously rejected by strict Argon2id hash checks.
- **Security Vulnerability**: Temporary fallback password logic in `backend/app/api/v1/endpoints/auth.py` accepts hardcoded passwords like `Govind@123` and `Admin@123` bypassing the database hash.

### 3.2 Face Recognition Marking Attendance for Different People
- **Critical Threshold Defect**: ArcFace 512-d normalized vectors have an inter-person random cosine similarity of `0.35 - 0.52`. The system configured `FACE_SIMILARITY_THRESHOLD = 0.48`. At 0.48, two different individuals with similar features easily score `0.49 - 0.51`, causing false positive matches!
- **Multi-Vector Max Aggregation**: The matching algorithm checks 1 centroid + 5 sample vectors and takes `max(scores)`. Comparing against 6 vectors and taking the maximum drastically multiplies the probability of a false match exceeding 0.48.
- **Dimensionality Mismatch in Gallery**: The database contains 9 legacy 128-d templates from old dlib days and only 2 modern 512-d templates (Student 1 and Student 15). When a 512-d query face is compared to 128-d vectors, similarity is 0.0. Consequently, Student 1 is the *only* candidate with non-zero similarity, easily winning the 1:N match and beating the ambiguity margin, falsely marking Student 1 present for anyone standing before the camera!
- **Anti-Spoofing Model Path Disconnected**: `PAD_MODEL_PATH` in `backend/app/core/config.py` resolves to `backend/app/storage/models/anti_spoof.onnx` (which does not exist), while the actual model file sits at `backend/storage/models/anti_spoof.onnx`.

### 3.3 Database State & Unnecessary Data
- Database contains **34 tables**, **25 users**, **3 institutions**, and **32 attendance records**.
- Only 1 administrator is required (`admin@gcrg.edu.in`), yet 24 test/demo accounts exist (including inactive test students, mock teachers, and duplicate admins).
- There is **no Alembic migration version table** (`alembic_version` is missing), and the `alembic/versions` directory has 0 migration files. Table schemas were created ad-hoc via `Base.metadata.create_all`.

### 3.4 Production Deployment Blockers
- `backend/requirements.txt` is missing crucial packages: `insightface`, `onnxruntime`, `scikit-learn`, `scikit-image`.
- On Render free tier (512MB RAM), loading InsightFace `buffalo_l` ONNX models requires ~800MB - 1GB RAM, risking immediate Out-Of-Memory (OOM) termination.
- Face sample photos stored in `backend/uploads/faces/` will be permanently lost upon cloud container restarts due to ephemeral disk storage.

---

## 4. Master Audit Document Directory

For in-depth analysis and technical breakdowns, refer to the following companion audit reports:

1. [LOGIN_BUG_REPORT.md](file:///C:/Users/Lenovo/OneDrive/Desktop/AttendX/LOGIN_BUG_REPORT.md): Complete diagnostic of Admin, Student, and Teacher authentication failures, Vercel SPA routing, CORS, and token lifecycles.
2. [FACE_RECOGNITION_SECURITY_REPORT.md](file:///C:/Users/Lenovo/OneDrive/Desktop/AttendX/FACE_RECOGNITION_SECURITY_REPORT.md): Mathematical and algorithmic breakdown of false acceptance, ArcFace thresholds, ONNX PAD anti-spoofing, and biometric gallery isolation.
3. [DATABASE_CLEANUP_PLAN.md](file:///C:/Users/Lenovo/OneDrive/Desktop/AttendX/DATABASE_CLEANUP_PLAN.md): Complete catalog of existing tables, unnecessary records, schema normalization, and zero-downtime PostgreSQL transition.
4. [DEPLOYMENT_READINESS_REPORT.md](file:///C:/Users/Lenovo/OneDrive/Desktop/AttendX/DEPLOYMENT_READINESS_REPORT.md): Cloud readiness audit covering Render, PostgreSQL, S3/Cloudinary storage, Docker packaging, and Vercel environment variables.
5. [FINAL_IMPLEMENTATION_PLAN.md](file:///C:/Users/Lenovo/OneDrive/Desktop/AttendX/FINAL_IMPLEMENTATION_PLAN.md): Step-by-step phased execution roadmap with dependencies, rollback safety, and test protocols.
