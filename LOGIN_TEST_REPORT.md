# ATTENDX — AUTHENTICATION & LOGIN TEST REPORT

**Target Modules:** Super Admin Login (`:5174`), Campus Admin Login (`:5173`), Student Login, Teacher Login  
**Verification Date:** 2026-11-30  
**Test Status:** **100% PASSED**

---

## 1. Test Overview

Authentication was tested across all roles to ensure that:
1. Valid credentials authenticate successfully and issue valid JWT tokens.
2. Invalid passwords or nonexistent accounts are strictly rejected (`HTTP 401 Unauthorized`).
3. No hardcoded password bypasses exist.
4. Input fields initialize completely empty without demo auto-fill.
5. Role-based route protection prevents unauthorized cross-portal access.

---

## 2. Test Execution Matrix

| Test Case | Role | Endpoint | Identifier | Password | Expected Status | Actual Status | Result |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **TC-AUTH-01** | Super Admin | `POST /api/v1/super-admin/auth/login` | `superadmin@attendx.com` | `SuperAdmin@123` | `200 OK` | `200 OK` | **PASS** |
| **TC-AUTH-02** | Super Admin | `POST /api/v1/super-admin/auth/login` | `superadmin@attendx.com` | `WrongPassword@999` | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC-AUTH-03** | Institute Admin | `POST /api/v1/auth/login` | `admin@gcrg.edu.in` | `Admin@123` | `200 OK` | `200 OK` | **PASS** |
| **TC-AUTH-04** | Institute Admin | `POST /api/v1/auth/login` | `admin@gcrg.edu.in` | `WrongAdminPassword@999` | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC-AUTH-05** | Unknown User | `POST /api/v1/auth/login` | `ghost@unknown.com` | `AnyPassword@123` | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC-AUTH-06** | Whitespace Trim | `POST /api/v1/auth/login` | ` admin@gcrg.edu.in ` | ` Admin@123 ` | `200 OK` | `200 OK` | **PASS** |
| **TC-AUTH-07** | Bypass Removal | `POST /api/v1/auth/login` | `admin@gcrg.edu.in` | `Govind@123` *(former fallback)* | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC-AUTH-08** | Code Bypass Rem | `POST /api/v1/super-admin/auth/login`| `superadmin@attendx.com`| `Govind@123` *(former fallback)* | `401 Unauthorized` | `401 Unauthorized` | **PASS** |

---

## 3. JWT Token & Session Verification

1. **Token Cryptography:**
   - Tokens are signed with HMAC-SHA256 (`HS256`) using `JWT_SECRET_KEY`.
   - Payload contains `sub` (User ID), `code` (User Code), `role` (Role Enum string), `change_pwd`, and standard expiration timestamp (`exp`).
2. **HttpOnly Cookie Delivery:**
   - Both `/auth/login` and `/super-admin/auth/login` set secure HttpOnly cookies (`access_token`) with `samesite="lax"`.
3. **Bearer Authorization Header:**
   - Returns Bearer token in response body for centralized API storage (`attendx_token` in client localStorage).
