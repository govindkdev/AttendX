# AttendX — Multi-College Smart Attendance & SaaS Platform Engine

**Platform:** AttendX Multi-Tenant SaaS Engine  
**Primary Institution:** GCRG Group of Institutions (Tenant #1, Lucknow, India)  
**Architecture:** Shared Asynchronous FastAPI Core + Dual Independent Frontends  

---

## 1. Multi-Portal Topography

AttendX operates two completely separated frontend applications sharing a single, high-performance FastAPI backend and database:

| Portal | Local URL | Directory | Target Audience | Access Role |
| :--- | :--- | :--- | :--- | :--- |
| **AttendX Campus Portal** | [http://localhost:5173](http://localhost:5173) | `frontend/` | Campus Students, Faculty, Institute Admins | `STUDENT`, `TEACHER`, `ADMIN` |
| **Super Admin Platform Portal** | [http://localhost:5174](http://localhost:5174) | `superadmin-frontend/` | Platform Owner, SaaS Operators | `SUPER_ADMIN` |
| **Shared Backend API** | [http://localhost:8000](http://localhost:8000) | `backend/` | Centralized Core REST Engine | Automated & Authenticated |
| **Swagger Interactive Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | `backend/` | Interactive API Schema & Probes | Developers & Admins |

---

## 2. Verified Master Credentials

### Super Admin Platform Portal (Port 5174)
- **URL:** [http://localhost:5174/login](http://localhost:5174/login)
- **Identifier:** `superadmin@attendx.com` *(or `SUP-001`)*
- **Password:** `SuperAdmin@123`
- **Role:** `SUPER_ADMIN`

### AttendX Main Campus Portal (Port 5173)
- **Institute Administrator:** `admin@gcrg.edu.in` *(or `ADM-001`)* | `Admin@123` | Role: `ADMIN`
- **Faculty / Teacher:** `rajesh.kumar@gcrg.edu.in` *(or `FAC-001` / `EMP-001`)* | `Teacher@123` | Role: `TEACHER`
- **Campus Student:** `rahul.verma@gcrg.edu.in` *(or `STU-001` / `2026CSE001`)* | `Student@123` | Role: `STUDENT`

---

## 3. Project Directory Structure

```
AttendX/
├── backend/                       # Shared FastAPI asynchronous backend (Port 8000)
│   ├── app/
│   │   ├── api/v1/endpoints/      # REST API endpoints (including super_admin.py)
│   │   ├── core/                  # Security, config, provisioning
│   │   ├── db/                    # Async session, SQLite DB, migrate_multitenant.py
│   │   ├── models/                # SQLAlchemy models (Institution, UserRole, etc.)
│   │   ├── permissions/           # RBAC dependency guards (require_super_admin)
│   │   └── main.py                # FastAPI app entry point & CORS
│   ├── tests/                     # Pytest automated test suite (22/22 passing)
│   └── requirements.txt
│
├── frontend/                      # AttendX Main Campus Portal (Port 5173)
│   ├── src/                       # Student, Teacher, and Institute Admin UI
│   ├── public/                    # Assets, logos, and favicon
│   ├── vercel.json                # SPA routing rewrites
│   └── package.json
│
├── superadmin-frontend/           # NEW Separate Super Admin Portal (Port 5174)
│   ├── src/
│   │   ├── components/            # Sidebar, TopHeader, StatCard, Modal, Badge
│   │   ├── context/               # Super Admin AuthContext
│   │   ├── layouts/               # SuperAdminLayout
│   │   ├── pages/                 # 9 Dedicated Platform Modules:
│   │   │   ├── Login.tsx          # Dedicated Super Admin login
│   │   │   ├── Dashboard.tsx      # Platform overview & real DB telemetry
│   │   │   ├── Institutions.tsx   # Provision, edit, and suspend colleges
│   │   │   ├── Admins.tsx         # Provision and govern campus administrators
│   │   │   ├── Users.tsx          # Global cross-campus user directory
│   │   │   ├── Subscriptions.tsx  # Free, Basic, Pro, Enterprise tier limits
│   │   │   ├── Analytics.tsx      # Cross-tenant telemetry and verification modes
│   │   │   ├── AuditLogs.tsx      # Immutable platform security trail
│   │   │   └── Settings.tsx       # Global SaaS configurations
│   │   └── services/              # Super Admin API client
│   ├── index.html
│   ├── vercel.json                # SPA routing rewrites
│   └── package.json
│
├── PROJECT_AUDIT.md               # Complete architecture & security audit
├── IMPLEMENTATION_PLAN.md         # Staged multi-tenant upgrade plan
├── MULTI_TENANT_ARCHITECTURE.md   # SaaS tenancy model & row-level security
├── SUPERADMIN_SETUP.md            # Operator guide for Super Admin portal
├── DEPLOYMENT_GUIDE.md            # Multi-domain production deployment manual
├── TEST_REPORT.md                 # 26/26 automated verification matrix
└── README.md
```

---

## 4. Local Execution Guide

To run the complete platform locally:

### Terminal 1: Backend Server (Port 8000)
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend'
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Terminal 2: AttendX Campus Portal (Port 5173)
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\frontend'
npm run dev
```

### Terminal 3: Super Admin Platform Portal (Port 5174)
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\superadmin-frontend'
npm run dev
```

---

## 5. Verification & Test Execution

### Run Comprehensive Multi-Tenant Integration Suite:
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend'
.\venv\Scripts\python.exe verify_superadmin_full.py
```

### Run Backend Pytest Suite:
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend'
.\venv\Scripts\python.exe -m pytest tests/
```

### Test Both Frontend Builds:
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\frontend'; npm run build
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\superadmin-frontend'; npm run build
```

---

## 6. Architecture Documentation Index

- [`PROJECT_AUDIT.md`](PROJECT_AUDIT.md) — Comprehensive technical audit of initial and upgraded codebase.
- [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) — Detailed staged architectural roadmap.
- [`MULTI_TENANT_ARCHITECTURE.md`](MULTI_TENANT_ARCHITECTURE.md) — Multi-institution tenancy model and RBAC barriers.
- [`SUPERADMIN_SETUP.md`](SUPERADMIN_SETUP.md) — Platform administration, module guides, and provisioning CLI.
- [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) — Domain mapping, environment examples, and Vercel/Nginx configs.
- [`TEST_REPORT.md`](TEST_REPORT.md) — Execution evidence across all 26 verification cases.
