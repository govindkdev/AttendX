# ATTENDX — PRODUCTION DEPLOYMENT READINESS & INFRASTRUCTURE AUDIT

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Deployment Stack:**
- **Backend API:** Render / AWS ECS / Ubuntu VPS (FastAPI, Uvicorn, Python 3.11+)
- **Main Campus Portal:** Vercel (`https://attendx-ai-kappa.vercel.app`)
- **Super Admin Portal:** Vercel (`https://superadmin-attendx.vercel.app`)
- **Database:** Managed PostgreSQL (Render PostgreSQL / Supabase / AWS RDS)
**Audit Status:** AUDIT ONLY — No code or deployment actions applied.

---

## 1. Executive Deployment Readiness Matrix

| Component | Target Platform | Current Status | Blocker Level |
| :--- | :--- | :---: | :---: |
| **Backend API Service** | Render Web Service | **NOT READY** | **CRITICAL** |
| **Biometric Dependencies** | Linux Container | **MISSING IN REQUIREMENTS** | **CRITICAL** |
| **Cloud Database** | PostgreSQL 16 | **CONFIGURED BUT UNTESTED** | **HIGH** |
| **File / Media Storage** | Ephemeral Disk | **EPHEMERAL DATA LOSS RISK** | **HIGH** |
| **Main Frontend (Campus)** | Vercel SPA | **UNCONNECTED TO BACKEND** | **CRITICAL** |
| **Super Admin Frontend** | Vercel SPA | **READY TO BUILD** | **MEDIUM** |
| **CORS & Origin Security** | FastAPI Middleware | **LOCAL-FOCUSED** | **HIGH** |

---

## 2. Critical Deployment Blockers & Root Causes

### BLOCKER-01: Missing ML & Biometric Dependencies in `requirements.txt`
- **File Path:** `backend/requirements.txt`
- **Severity:** **CRITICAL / BUILD BLOCKER**
- **Root Cause:**
  `backend/requirements.txt` currently lists:
  ```
  fastapi>=0.111.0
  uvicorn[standard]>=0.30.0
  pydantic>=2.7.0
  sqlalchemy>=2.0.30
  asyncpg>=0.29.0
  opencv-python-headless>=4.9.0.80
  numpy>=1.26.0
  pillow>=10.3.0
  ...
  ```
  Crucial biometric libraries **`insightface`** and **`onnxruntime`** are completely missing from `requirements.txt`!
- **Impact on Render / Cloud:**
  When Render runs `pip install -r requirements.txt`, neither `insightface` nor `onnxruntime` will be installed. On the first face attendance request, the backend will fail with:
  `ModuleNotFoundError: No module named 'insightface'`.
- **Recommended Fix:**
  Add the required biometric dependencies to `requirements.txt`:
  ```txt
  insightface==0.7.3
  onnxruntime>=1.18.0
  scikit-learn>=1.4.0
  scikit-image>=0.23.0
  ```

---

### BLOCKER-02: InsightFace Model Download Timeout & RAM Exhaustion on Render Free Tier
- **Subsystem:** Linux Container Cold Boot & Model Loading
- **Severity:** **HIGH**
- **Root Cause:**
  1. On first run, InsightFace attempts to download the ~350MB `buffalo_l.zip` package from GitHub/Google Drive to `~/.insightface/models/buffalo_l/`. On Render, slow external downloads during container startup will trigger health check timeouts (504 Gateway Timeout).
  2. Loading the complete `buffalo_l` suite (RetinaFace 10G detector, ArcFace w600k_r50 recognition, 2D-106 landmarks, gender/age) consumes **~750MB to 1.1GB of RAM**. Render's Free tier provides only **512MB RAM**, which will cause an instant Out-Of-Memory (`OOMKilled`) crash!
- **Recommended Fix:**
  1. Use Render Starter or Standard tier ($7/month, 2GB RAM minimum), OR build a custom Docker container with models pre-baked into the image.
  2. In `backend/app/services/face_service.py`, disable unused analysis tasks (gender, age, 3D landmarks) and only load detector + ArcFace feature extractor.

---

### BLOCKER-03: Ephemeral File Storage (Face Samples Lost on Restart)
- **Subsystem:** Disk File Storage (`backend/uploads/faces/`, `storage/`)
- **Severity:** **HIGH**
- **Root Cause:**
  Cloud hosting services like Render, Heroku, and Railway use **ephemeral filesystems**. Any file written to local disk (such as `backend/uploads/faces/1/sample_1.jpg`) is erased every time the service restarts, redeploys, or spins down from inactivity.
- **Recommended Fix:**
  1. For production, integrate a cloud object store (AWS S3, Cloudinary, or Supabase Storage) via a pluggable storage provider.
  2. Store the public secure URL in `FaceSample.file_path` instead of local filesystem paths.

---

### BLOCKER-04: Vercel Frontend Build Environment Variables Unconfigured
- **Subsystem:** Vercel Production Build (`attendx-ai-kappa.vercel.app`)
- **Severity:** **CRITICAL**
- **Root Cause:**
  Vite evaluates `import.meta.env.VITE_API_BASE_URL` **at build time** (static compilation). If `VITE_API_BASE_URL` is not set in Vercel's Environment Variables dashboard, the compiled JavaScript bundle defaults to `/api/v1` (relative to Vercel).
- **Recommended Fix:**
  In Vercel Project Settings -> **Environment Variables**:
  - Name: `VITE_API_BASE_URL`
  - Value: `https://your-render-backend.onrender.com` (or production API domain)
  - Environment: Production, Preview, Development.
  Trigger a fresh build on Vercel after saving.

---

### BLOCKER-05: CORS Allowed Origins in Backend
- **File Path:** `backend/app/core/config.py` (Lines 37-47)
- **Severity:** **HIGH**
- **Root Cause:**
  `ALLOWED_ORIGINS` in `config.py` currently contains:
  ```python
  "http://localhost:5173",
  "http://localhost:5174",
  "https://attendx-ai-kappa.vercel.app",
  "https://rude-comics-camp.loca.lt"
  ```
  If the Super Admin portal is deployed to a separate Vercel domain (e.g. `https://superadmin-attendx.vercel.app`), browser preflight requests (`OPTIONS`) will be rejected with `CORS origin denied`.
- **Recommended Fix:**
  Add configurable environment variable `ADDITIONAL_CORS_ORIGINS` or explicit production domain mapping in `config.py`.

---

## 3. Production Environment Variable Checklist

### Backend (`Render / Production VPS`)
```ini
ENVIRONMENT=production
DEBUG=false
APP_NAME=AttendX
APP_VERSION=2.0.0

# Cryptography (64-char hex strings)
APP_SECRET_KEY=secure_generated_key_minimum_32_characters
JWT_SECRET_KEY=secure_generated_key_minimum_32_characters
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480

# Production Database (PostgreSQL)
DATABASE_URL=postgresql+asyncpg://attendx_user:your_secure_password@dpg-xxxxx.oregon-postgres.render.com/attendx_db

# CORS Allowed Frontends
FRONTEND_ORIGIN=https://attendx-ai-kappa.vercel.app
SUPERADMIN_FRONTEND_ORIGIN=https://superadmin-attendx.vercel.app

# Storage & Models
STORAGE_DIR=/app/storage
FACE_SIMILARITY_THRESHOLD=0.70
FACE_AMBIGUITY_MARGIN=0.10
PAD_THRESHOLD=0.65
```

### Main Campus Frontend (`Vercel`)
```ini
VITE_API_BASE_URL=https://attendx-backend.onrender.com
```

### Super Admin Frontend (`Vercel`)
```ini
VITE_API_BASE_URL=https://attendx-backend.onrender.com
VITE_PLATFORM_NAME=AttendX Super Admin Platform Engine
```
