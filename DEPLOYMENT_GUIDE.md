# AttendX Production Deployment Guide

**Target Environment:** Multi-Domain Enterprise Cloud  
**Architecture:** Shared Microservices API + Dual Distinct Frontends  

---

## 1. Domain Mapping & Production Topography

```
┌─────────────────────────────────┬───────────────────────────────┬─────────────────────────────┐
│ Domain                          │ Target Application            │ Deployment Host             │
├─────────────────────────────────┼───────────────────────────────┼─────────────────────────────┤
│ https://attendx.com             │ Main Campus Portal            │ Vercel / Cloudflare Pages   │
│ https://superadmin.attendx.com  │ Super Admin Platform Portal   │ Vercel / Cloudflare Pages   │
│ https://api.attendx.com         │ Shared FastAPI Asynchronous   │ Ubuntu VPS / AWS ECS / Render│
└─────────────────────────────────┴───────────────────────────────┴─────────────────────────────┘
```

---

## 2. Environment Configurations

### 2.1 Backend (`backend/.env`)
```ini
ENVIRONMENT=production
DEBUG=false
APP_NAME=AttendX
APP_VERSION=2.0.0

# Cryptography & Security Keys
APP_SECRET_KEY=generate_cryptographically_secure_random_string_32_chars_min
JWT_SECRET_KEY=generate_another_cryptographically_secure_random_string_32_chars_min
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480

# Production CORS Allowed Origins
FRONTEND_ORIGIN=https://attendx.com
SUPERADMIN_FRONTEND_ORIGIN=https://superadmin.attendx.com
BACKEND_PUBLIC_URL=https://api.attendx.com

# Production Database (PostgreSQL or Enterprise Managed SQLite)
DATABASE_URL=postgresql+asyncpg://attendx_user:your_secure_password@db-host:5432/attendx_db
```

### 2.2 Main Campus Frontend (`frontend/.env`)
```ini
VITE_API_BASE_URL=https://api.attendx.com/api/v1
```

### 2.3 Super Admin Frontend (`superadmin-frontend/.env`)
```ini
VITE_API_BASE_URL=https://api.attendx.com/api/v1
VITE_PLATFORM_NAME=AttendX Super Admin Platform Engine
VITE_PORT=5174
```

---

## 3. Production Build Instructions

### 3.1 Super Admin Frontend (`superadmin-frontend/`)
```bash
cd superadmin-frontend
npm install
npm run build
```
Output directory: `superadmin-frontend/dist/`

### 3.2 Main AttendX Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run build
```
Output directory: `frontend/dist/`

### 3.3 Backend (`backend/`)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # (or .\venv\Scripts\Activate on Windows)
pip install -r requirements.txt
python -m app.db.migrate_multitenant
```

---

## 4. Vercel SPA Deployment (Both Frontends)

Both `frontend/` and `superadmin-frontend/` include a production-ready `vercel.json` configured with Single-Page Application (SPA) routing rewrites:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Vercel Deployment Settings:
- **Main AttendX:**
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_BASE_URL=https://api.attendx.com/api/v1`

- **Super Admin:**
  - Root Directory: `superadmin-frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_BASE_URL=https://api.attendx.com/api/v1`

---

## 5. Nginx Reverse Proxy Configuration (Production Backend)

```nginx
server {
    server_name api.attendx.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/api.attendx.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.attendx.com/privkey.pem;
}
```

---

## 6. Systemd Production Daemon Service (`/etc/systemd/system/attendx.service`)

```ini
[Unit]
Description=AttendX FastAPI High-Performance Backend Service
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/AttendX/backend
Environment="PATH=/var/www/AttendX/backend/venv/bin"
ExecStart=/var/www/AttendX/backend/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4

[Install]
WantedBy=multi-user.target
```
