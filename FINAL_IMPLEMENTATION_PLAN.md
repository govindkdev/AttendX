# ATTENDX — FINAL IMPLEMENTATION & REMEDIATION PLAN

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Execution Condition:** PENDING USER APPROVAL — ZERO CHANGES APPLIED YET  
**Target Goal:** Transform AttendX into a production-grade, secure, multi-tenant smart attendance system with a clean database, hardened biometric recognition, and zero demo/fake data.

---

## 1. Phased Execution Roadmap Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 1: Database Baseline & Pre-Cleanup Backup                        │
│ - Cryptographic snapshot of active attendx.db                          │
│ - Standardize database path configuration                              │
│ - Initialize Alembic baseline migration tracking                      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 2: Complete Purge of Demo Data & Initial Admin Provisioning      │
│ - Purge 24 demo users, 32 fake attendance records, legacy 128-d vectors │
│ - Create CLI provisioner for exactly one initial Administrator         │
│ - Remove all hardcoded password bypasses from backend code             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 3: Biometric Face Recognition Pipeline Hardening                 │
│ - Raise ArcFace similarity threshold to 0.70                           │
│ - Enforce centroid-only matching (eliminate loose max() aggregation)   │
│ - Fix MiniFASNet ONNX Anti-Spoofing PAD model path                     │
│ - Enforce strict 512-d ArcFace template schema                         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 4: Production Packaging & Cloud Backend Deployment               │
│ - Update requirements.txt (insightface, onnxruntime, etc.)             │
│ - Create production Dockerfile & render.yaml                           │
│ - Configure cloud PostgreSQL migration & S3/Cloudinary storage adapter │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 5: Dual Frontend Vercel Integration                              │
│ - Set VITE_API_BASE_URL in Vercel project environment variables        │
│ - Verify build outputs (dist/) and SPA rewrites                        │
│ - End-to-end cloud login verification (Admin, Teacher, Student, Super) │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Phase 6: Final Verification & Security Regression Suite                │
│ - Automated authentication tests (valid vs rejected)                   │
│ - Impersonation rejection test (Person B vs Student A)                 │
│ - Multi-tenant isolation verification                                  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Detailed Task Breakdown by Phase

### Phase 1: Database Baseline & Path Normalization
1. **Task 1.1: Snapshot Backup**:
   - Create `backend/app/attendx.db.backup.<timestamp>` and verify integrity.
2. **Task 1.2: Path Standardization**:
   - In `backend/app/core/config.py`, standardize `DEFAULT_DB_PATH` to eliminate ambiguity between `backend/attendx.db` and `backend/app/attendx.db`.
3. **Task 1.3: Alembic Baseline Migration**:
   - Create initial Alembic revision reflecting the current 34 tables with dual PostgreSQL/SQLite syntax.

---

### Phase 2: Database Cleanup & Secure Initial Admin Provisioning
1. **Task 2.1: Data Purge Script**:
   - Execute an atomic transaction script to delete:
     - 24 dummy/test user accounts.
     - 15 test student profiles.
     - 5 test teacher profiles.
     - 32 demo attendance records.
     - 11 outdated face templates.
     - 284 face samples and physical files in `backend/uploads/faces/`.
     - Test Institutions 2 and 3.
2. **Task 2.2: Retain Core Institution #1**:
   - Ensure GCRG Group of Institutions (`GCRG-001`, `ACTIVE`, `ENTERPRISE`) remains intact.
3. **Task 2.3: Secure Admin Provisioning CLI**:
   - Build `backend/app/cli/provision_admin.py` allowing secure administrator creation:
     - Email: `admin@gcrg.edu.in`
     - User Code: `ADM-001`
     - Secure Argon2id password hashing via hidden terminal prompt or `INITIAL_ADMIN_PASSWORD` env var.
     - `must_change_password = True` enforced on first login.
4. **Task 2.4: Eliminate Code Bypasses**:
   - Remove lines 78-92 in `backend/app/api/v1/endpoints/auth.py` and `super_admin.py` that accepted fallback passwords like `Govind@123` or `Admin@123`.

---

### Phase 3: Biometric Security Hardening
1. **Task 3.1: Raise Similarity Threshold**:
   - In `backend/app/core/config.py`, update:
     `FACE_SIMILARITY_THRESHOLD = 0.70` (from 0.48).
     `FACE_AMBIGUITY_MARGIN = 0.10` (from 0.08).
2. **Task 3.2: Centroid-Only Identity Matching**:
   - Refactor `match_embedding_against_template` in `backend/app/services/face_service.py` to compare exclusively against the normalized centroid vector.
3. **Task 3.3: Fix ONNX PAD Anti-Spoofing Path**:
   - In `config.py`, point `PAD_MODEL_PATH` to `backend/storage/models/anti_spoof.onnx` so MiniFASNet V2 presentation attack detection is active and verified.
4. **Task 3.4: Strict 512-d Template Validation**:
   - Reject any enrollment vector that is not exactly 512 dimensions normalized to unit length.

---

### Phase 4: Production Dependencies & Packaging
1. **Task 4.1: Update `requirements.txt`**:
   - Add `insightface==0.7.3`, `onnxruntime>=1.18.0`, `scikit-learn`, and `scikit-image`.
2. **Task 4.2: Production Dockerfile**:
   - Create multi-stage Docker build with Debian-slim base, C++ build dependencies, and pre-downloaded InsightFace models to prevent startup timeouts.
3. **Task 4.3: Persistent Cloud Storage Adapter**:
   - Implement pluggable storage service for student face sample uploads (S3/Cloudinary/Local).

---

### Phase 5: Dual Frontend Cloud Integration
1. **Task 5.1: Vercel Environment Configuration**:
   - Set `VITE_API_BASE_URL` in Vercel project settings to the cloud backend endpoint.
2. **Task 5.2: CORS Whitelisting**:
   - Ensure backend allows the production domains for both `frontend/` and `superadmin-frontend/`.
3. **Task 5.3: Production Build Verification**:
   - Run `npm run build` on both frontends with 0 errors.

---

### Phase 6: End-to-End Verification Protocol
1. **Test 6.1: Authentication Security**:
   - Verify correct admin password logs in.
   - Verify incorrect password returns `401 Unauthorized`.
   - Verify role-based dashboard routing.
2. **Test 6.2: Biometric Impersonation Test**:
   - Verify enrolled student matches with score $> 0.70$.
   - Verify different individual scores $< 0.60$ and is firmly rejected with `403 Impersonation / Unrecognized Face`.
3. **Test 6.3: Clean Database Audit**:
   - Verify `SELECT count(*) FROM users` equals 1 (or 2 including Super Admin).
   - Verify zero fake attendance records exist.

---

## 3. Rollback & Safety Mechanisms

- **Pre-execution checkpoint**: Complete SQLite and storage directory backup.
- **Atomic transactions**: Every database cleanup script operates inside a database transaction block (`BEGIN ... COMMIT`) that rolls back automatically on error.
- **Audit-only mode active**: No execution occurs until explicit user approval.
