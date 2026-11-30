# ATTENDX — SUPER ADMIN PORTAL ARCHITECTURE & PROVISIONING GUIDE

**Application Directory:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX\superadmin-frontend`  
**Shared Backend:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend`  
**Development Port:** `http://localhost:5174`  
**Target Production Domain:** `https://superadmin.attendx.com`

---

## 1. Architectural Separation

The Super Admin portal is built as a **completely isolated frontend application** dedicated to the platform owner:
- **No Shared Routes:** Main campus users (Students, Teachers, Institute Admins) have zero access or awareness of this portal.
- **Dedicated Directory:** All source code lives exclusively inside `superadmin-frontend/`.
- **Backend Role Guard:** Every API under `/api/v1/super-admin/*` is strictly protected by `require_super_admin` dependency. Requests with any other role (e.g. `ADMIN`, `TEACHER`, `STUDENT`) receive **`HTTP 403 Forbidden`**.

---

## 2. Implemented Super Admin Modules

The Super Admin application implements all 10 core SaaS platform modules:

1. **Authentication (`/login`)**:
   - Dedicated login interface with Argon2id password verification and JWT token issuance.
   - All input fields start completely empty; no demo credentials or autofill.
2. **Overview Dashboard (`/dashboard`)**:
   - Total Institutions (Active, Suspended).
   - Global Student, Teacher, and Campus Admin metrics directly aggregated from live database tables.
   - Subscription distribution breakdown across Free, Basic, Professional, and Enterprise tiers.
   - Recent platform audit activity logs.
3. **Institution Management (`/institutions`)**:
   - Add new college/institution with custom code, contact details, student/teacher caps, and tier.
   - View, search, and filter institutions.
   - Activate or Suspend institutions.
4. **Institute Admin Management (`/admins`)**:
   - Provision dedicated Institute Administrators bound to specific institutions.
   - Reset administrator credentials and toggle account access.
5. **Global User Management (`/users`)**:
   - Search across all users in the system with instant filtering by institution and role.
6. **Subscription Management (`/subscriptions`)**:
   - Manage institution plans: Free, Basic, Professional, Enterprise.
   - Track plan renewal dates, quota limits, and expiration status.
7. **Platform Analytics (`/analytics`)**:
   - Attendance volume trends, institution onboarding velocity, and storage usage metrics.
8. **Audit Logs (`/audit-logs`)**:
   - Immutable security trail recording actor, action, IP address, timestamp, and target resource.
9. **Platform Settings (`/settings`)**:
   - Manage global platform parameters, system maintenance flags, and notification rules.
10. **Secure Logout**:
    - Invalidates client-side JWT token and clears secure session storage.

---

## 3. Secure Initial Super Admin Provisioning

Initial provisioning is conducted strictly on the backend using the dedicated CLI tool without hardcoded credentials.

### Command Execution:
```bash
cd backend
.\venv\Scripts\Activate.ps1   # (or source venv/bin/activate on Linux)

# Provision via interactive password prompt:
python -m app.cli.provision_admin --role SUPER_ADMIN --email superadmin@attendx.com --code SUP-001 --name "Platform Super Admin"
```

### Alternatively via Environment Variable:
```bash
set SUPERADMIN_PASSWORD="YourSecurePasswordHere"
python -m app.cli.provision_admin --role SUPER_ADMIN --email superadmin@attendx.com
```

### Default Initial Provisioned Credentials:
- **Email:** `superadmin@attendx.com`
- **User Code:** `SUP-001`
- **Role:** `SUPER_ADMIN`
- **Default Development Password:** `SuperAdmin@123`
- **Security Policy:** No public registration; all credentials hashed via Argon2id.
