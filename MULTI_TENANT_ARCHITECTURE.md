# AttendX Multi-Tenant SaaS Architecture

**Document Version:** 2.0.0  
**Target Platform:** AttendX — AI-Powered Smart Attendance & Campus Management System  
**Engine:** Shared Asynchronous Backend + Discrete Multi-Portal Frontends

---

## 1. Architectural Model & Tenancy Paradigm

AttendX utilizes a **Pooled Database Multi-Tenant Architecture with Row-Level Tenant Scoping & Cryptographic RBAC**. 

```
                                  ┌────────────────────────┐
                                  │   Platform SuperAdmin  │
                                  │   (:5174 / dedicated)  │
                                  └───────────┬────────────┘
                                              │
                     ┌────────────────────────┼────────────────────────┐
                     │                        │                        │
        ┌────────────▼───────────┐ ┌──────────▼───────────┐ ┌──────────▼───────────┐
        │  Institution 1 (GCRG)  │ │  Institution 2 (Apex)│ │  Institution 3 (IIT) │
        │  Campus Portal (:5173) │ │  Campus Portal       │ │  Campus Portal       │
        │  - Admin: ADM-001      │ │  - Admin: APEX-ADM   │ │  - Admin: IIT-ADM    │
        │  - Teachers: TCH-*     │ │  - Teachers: TCH-*   │ │  - Teachers: TCH-*   │
        │  - Students: STU-*     │ │  - Students: STU-*   │ │  - Students: STU-*   │
        └────────────┬───────────┘ └──────────┬───────────┘ └──────────┬───────────┘
                     │                        │                        │
                     └────────────────────────┼────────────────────────┘
                                              │  Bearer JWT (with Role & Tenant Context)
                                              ▼
                             ┌──────────────────────────────────┐
                             │       Shared FastAPI Core        │
                             │       (http://localhost:8000)    │
                             │  - `require_super_admin`         │
                             │  - `require_admin`               │
                             │  - `require_teacher`             │
                             │  - `require_student`             │
                             └────────────────┬─────────────────┘
                                              │
                                              ▼
                             ┌──────────────────────────────────┐
                             │       Shared SQLite Database     │
                             │       backend/app/attendx.db     │
                             │  - institutions                  │
                             │  - users (institution_id scoped) │
                             │  - departments (scoped)          │
                             │  - attendance_records            │
                             └──────────────────────────────────┘
```

---

## 2. Relational Hierarchy & Data Isolation

### 2.1 The `institutions` Entity
The root of tenancy is the `institutions` table:
- **`id`**: Primary Key (1 = GCRG Group of Institutions)
- **`code`**: Unique institutional code (e.g. `GCRG-001`, `APEX-6019`)
- **`slug`**: URL-friendly tenant slug (e.g. `gcrg`, `apex`)
- **`status`**: Tenancy lifecycle (`ACTIVE`, `SUSPENDED`, `PENDING`)
- **`subscription_plan`**: Licensing tier (`FREE`, `BASIC`, `PROFESSIONAL`, `ENTERPRISE`)
- **`max_students` / `max_teachers`**: Quota enforcement barriers

### 2.2 Scoped Entities
1. **`users`**:
   - `institution_id = NULL`: Platform Super Administrator (`role == 'SUPER_ADMIN'`)
   - `institution_id = N`: Associated exclusively with Institution $N$.
2. **`departments`**:
   - `institution_id = N`: Scoped to Institution $N$. Courses, branches, subjects, and timetables inherit their tenancy through department association.

### 2.3 Tenant Isolation Guarantee
- **Super Administrator**: Holds platform-wide cross-tenant visibility.
- **Campus Administrators**: Restricted to records belonging to their authenticated institution (`current_user.institution_id`).
- **Instructors & Students**: Access only classes, sessions, timetables, and attendance logs within their institution's scope.
- **Frontend Independence**: Tenant IDs are never trusted from client payloads. They are extracted directly from the verified cryptographic JWT bearer token on the backend.

---

## 3. Subscription & Quota Model

| Plan Tier | Max Students | Max Faculty | Features Included |
| :--- | :--- | :--- | :--- |
| **FREE** | 100 | 10 | Daily QR Sessions, Basic Attendance, Classroom Scheduling |
| **BASIC** | 500 | 30 | AI Facial Recognition, Expiring Signed QR Tokens, SMS Notifications |
| **PROFESSIONAL** | 2,000 | 100 | Multi-Campus GPS Geofencing, Comprehensive Audit Logs, Excel Analytics |
| **ENTERPRISE** | Custom (10,000+) | Custom (500+) | Unlimited Faculty, Multi-Campus Subnets, Custom SLA, Priority Security |

---

## 4. Super Admin Hard Security Barriers

1. **No Shared Frontend**: Super Admin code lives exclusively in `superadmin-frontend/`. No links, modals, or references exist in `frontend/`.
2. **Dedicated Login Endpoint**: `/api/v1/super-admin/auth/login` checks `user.role == UserRole.SUPER_ADMIN`.
3. **Backend Authorization Dependency**: Every Super Admin endpoint is guarded by `Depends(require_super_admin)`. If an Institute Admin, Teacher, or Student attempts access, the backend immediately halts execution and returns **HTTP 403 Forbidden**.
