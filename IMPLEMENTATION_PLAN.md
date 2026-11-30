# AttendX Super Admin & Multi-Tenant Implementation Plan

**Date:** November 26, 2026  
**Status:** Approved for Execution  
**Project Path:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`

---

## 1. Architecture Overview

AttendX is scaling from a single-institute installation into a multi-college SaaS architecture while maintaining strict isolation, backward compatibility, and zero downtime for existing GCRG campus users.

```
┌─────────────────────────────────┐        ┌──────────────────────────────────┐
│   AttendX Campus Portal         │        │   Super Admin Platform Portal    │
│   (Students, Teachers, Admins)  │        │   (Platform Owner / Super Admin) │
│   http://localhost:5173         │        │   http://localhost:5174          │
│   Folder: frontend/             │        │   Folder: superadmin-frontend/   │
└────────────────┬────────────────┘        └─────────────────┬────────────────┘
                 │                                           │
                 │          REST API Calls (Bearer JWT)      │
                 └───────────────────┬───────────────────────┘
                                     │
                    ┌────────────────▼────────────────┐
                    │      Shared FastAPI Backend     │
                    │      http://localhost:8000      │
                    │      Folder: backend/           │
                    │   - RBAC Security Layer         │
                    │   - Tenant Isolation Guards     │
                    │   - Super Admin & Campus APIs   │
                    └────────────────┬────────────────┘
                                     │
                    ┌────────────────▼────────────────┐
                    │      Shared SQLite Database     │
                    │      backend/app/attendx.db     │
                    │   - institutions (Multi-Tenant) │
                    │   - users (SUPER_ADMIN, etc.)   │
                    │   - GCRG Data (Tenant #1)       │
                    └─────────────────────────────────┘
```

---

## 2. Staged Implementation Steps

### Phase 2: Database Schema & Backend Permissions
1. **Schema Enhancements in `backend/app/models/entities.py`**:
   - Add `SUPER_ADMIN = "SUPER_ADMIN"` to `UserRole` enum.
   - Define `InstitutionStatus` (`ACTIVE`, `SUSPENDED`, `PENDING`).
   - Define `SubscriptionPlan` (`FREE`, `BASIC`, `PROFESSIONAL`, `ENTERPRISE`).
   - Create `Institution` model with fields: `id`, `code`, `name`, `slug`, `address`, `contact_email`, `contact_phone`, `status`, `subscription_plan`, `subscription_expires_at`, `max_students`, `max_teachers`, `created_at`, `updated_at`.
   - Add `institution_id` foreign key column to `users` and `departments`.
2. **Safe Migration Script**:
   - Create `institutions` table if not exists.
   - Insert primary record: `Institution ID 1: GCRG Group of Institutions` (`code="GCRG-001"`, `slug="gcrg"`).
   - Add `institution_id` column to `users` and `departments` if missing, defaulting to `1`.
   - Ensure existing GCRG records reference `institution_id = 1`.
3. **Super Admin Provisioning CLI**:
   - Script to provision `SUPER_ADMIN` account with email `superadmin@attendx.com`, code `SUP-001`, and secure Argon2id hashed password.
4. **Backend Dependencies & RBAC (`backend/app/permissions/deps.py`)**:
   - Add `require_super_admin` dependency ensuring only users with `role == UserRole.SUPER_ADMIN` can access Super Admin endpoints.
5. **Super Admin Endpoints (`backend/app/api/v1/endpoints/super_admin.py`)**:
   - `POST /api/v1/super-admin/auth/login`: Dedicated Super Admin authentication.
   - `GET /api/v1/super-admin/auth/me`: Profile and platform permissions.
   - `GET /api/v1/super-admin/dashboard`: Platform KPIs (total institutions, active/suspended, student count, teacher count, admin count, attendance records, recent platform activity).
   - `GET/POST/PUT /api/v1/super-admin/institutions`: Institution listing, creation, updating, status toggle (ACTIVE/SUSPENDED).
   - `GET/POST/PUT /api/v1/super-admin/admins`: Institute Admin provisioning and management.
   - `GET /api/v1/super-admin/users`: Global user search and filtering across institutions.
   - `GET/PUT /api/v1/super-admin/subscriptions`: Subscription plans and assignments.
   - `GET /api/v1/super-admin/analytics`: Real database analytics and institution growth metrics.
   - `GET /api/v1/super-admin/audit-logs`: Platform-wide security audit logs.
   - `GET/PUT /api/v1/super-admin/settings`: Global platform configurations.
6. **CORS Update (`backend/app/core/config.py`)**:
   - Allow `http://localhost:5173`, `http://localhost:5174`, `http://localhost:5175`.

### Phase 3 & 4: Super Admin Frontend (`superadmin-frontend/`)
1. **Scaffold Vite Project**:
   - React 18, TypeScript, Tailwind CSS, Lucide icons, React Router DOM.
   - Port configured to `5174` in `vite.config.ts`.
   - Dedicated styling with Executive SaaS dark theme (`#070B14`, `#0D1527`, `#111C33`, `#3B82F6`, `#8B5CF6`, `#06B6D4`).
2. **Core Frontend Structure**:
   - `src/services/api.ts`: Super Admin API client connecting to `http://localhost:8000/api/v1/super-admin`.
   - `src/context/AuthContext.tsx`: Dedicated Super Admin authentication state.
   - `src/layouts/SuperAdminLayout.tsx`: Sleek sidebar, top header, breadcrumbs, search, user dropdown.
   - `src/pages/`:
     - `Login.tsx`: Dedicated Super Admin login screen.
     - `Dashboard.tsx`: Platform overview with live KPIs, charts, and activity feeds.
     - `Institutions.tsx`: Manage institutions (add, view, edit, suspend/activate).
     - `Admins.tsx`: Manage Institute Admins (create, assign to institution, activate/deactivate).
     - `Users.tsx`: Global user directory with multi-filter by institution and role.
     - `Subscriptions.tsx`: Subscription tier management and tracking.
     - `Analytics.tsx`: Platform growth, attendance metrics, institutional usage.
     - `AuditLogs.tsx`: Security and administrative audit trail.
     - `Settings.tsx`: Global platform configuration.
3. **Route Protection**:
   - `ProtectedRoute.tsx` verifying Super Admin token and redirecting unauthorized users.

### Phase 5: Verification & Testing
1. Automated Auth & RBAC test suite:
   - Super Admin login verification.
   - Normal users (Admin, Teacher, Student) blocked with 403 on Super Admin APIs.
   - Anonymous requests blocked with 401.
   - Super Admin CRUD on Institutions, Admins, and Subscriptions.
2. Concurrent localhost execution:
   - AttendX Campus Portal: `http://localhost:5173`
   - Super Admin Portal: `http://localhost:5174`
   - Backend API: `http://localhost:8000`

### Phase 6: Documentation
- `MULTI_TENANT_ARCHITECTURE.md`, `SUPERADMIN_SETUP.md`, `DEPLOYMENT_GUIDE.md`, `TEST_REPORT.md`, updated `README.md`.

---
*Implementation Plan Ready for Immediate Execution.*
