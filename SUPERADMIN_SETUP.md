# AttendX Super Admin Setup & Administration Guide

**Document Version:** 1.0.0  
**Target:** Platform Owners, DevOps Engineers, and System Operators  
**Portal Port:** `http://localhost:5174`  
**Shared Backend:** `http://localhost:8000`

---

## 1. Initial Provisioning & Master Credentials

The Super Administrator account is provisioned directly into the backend database using Argon2id cryptographic hashing. It cannot be registered via public sign-up.

### Default Master Credentials:
- **Email:** `superadmin@attendx.com`
- **User Code:** `SUP-001`
- **Role:** `SUPER_ADMIN`
- **Default Password:** `SuperAdmin@123`
- **Portal URL:** [http://localhost:5174/login](http://localhost:5174/login)

### To Re-provision or Reset Super Admin via CLI:
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\backend'
.\venv\Scripts\python.exe -m app.db.migrate_multitenant
```

---

## 2. Launching the Super Admin Portal

### Development Mode (Port 5174):
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\superadmin-frontend'
npm run dev
```
The application will launch and bind strictly to **`http://localhost:5174/`**.

### Building for Production:
```powershell
cd 'C:\Users\Lenovo\OneDrive\Desktop\AttendX\superadmin-frontend'
npm run build
```
Build output is generated into `superadmin-frontend/dist/`.

---

## 3. Operational Guide by Module

### 3.1 Overview Dashboard (`/dashboard`)
- Displays real-time aggregate statistics queried from live database tables.
- Monitored metrics: Total Institutions, Active vs Suspended Colleges, Total Active Students, Total Teachers, Attendance Records.
- Recent platform-wide audit log activity.

### 3.2 Institution Management (`/institutions`)
- **Add Institution**: Click *Provision College* and specify:
  - **Code**: Unique institutional identifier (e.g., `IITB-001`, `MIT-2026`).
  - **Slug**: URL-safe identifier (e.g., `iitb`).
  - **Plan Tier**: `FREE`, `BASIC`, `PROFESSIONAL`, or `ENTERPRISE`.
  - **Student & Faculty Quotas**: Hard boundaries for user registrations.
- **Suspend/Activate**: Instantly toggle tenant status. Suspended institutions prevent further logins across their students and teachers.

### 3.3 Institute Admin Management (`/admins`)
- **Provision Campus Admin**:
  - Assign to target institution.
  - Generates institutional user code (e.g. `GCRG-ADM-002`).
  - Provides initial password.
  - **Immediate Login**: The new Institute Admin can immediately log into the **Main AttendX Portal (`http://localhost:5173/admin/login`)**.
- **Password Reset**: Securely reset an Institute Admin's password if compromised.
- **Deactivation**: Instantly blocks the admin from logging into the campus portal.

### 3.4 Global User Directory (`/users`)
- View and search all registered users across all campus tenants.
- Multi-filter by institution and by role (`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`).

### 3.5 Subscription Governance (`/subscriptions`)
- Monitor student quota consumption against licensed capacity.
- Upgrade institutional tiers (e.g. from `BASIC` to `ENTERPRISE`).

### 3.6 Platform Analytics (`/analytics`)
- Telemetry across AI Facial Recognition, Expiring QR sessions, and Manual entries.
- College activity rankings based on volume of verified attendance sessions.

### 3.7 Platform Audit Logs (`/audit-logs`)
- Live security event logs with actor, action, resource, timestamp, and client IP address.

### 3.8 System Settings (`/settings`)
- Global platform configurations, maintenance mode toggles, and token expiry settings.
