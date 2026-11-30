import requests
import random
import time

BASE_URL = 'http://127.0.0.1:8000/api/v1'

def main():
    print('======================================================================')
    print('   ATTENDX FULL MULTI-TENANT & SUPER ADMIN INTEGRATION TEST SUITE     ')
    print('======================================================================')

    # 1. Main Portal Authentication (GCRG Users)
    print('\n[1] VERIFYING ATTENDX MAIN PORTAL AUTHENTICATION (ALL 3 ROLES):')
    
    # Admin
    r_adm = requests.post(f'{BASE_URL}/auth/login', json={'identifier': 'admin@gcrg.edu.in', 'password': 'Govind@123'})
    assert r_adm.status_code == 200, f"Admin login failed: {r_adm.text}"
    adm_token = r_adm.json()['access_token']
    print(f"   -> GCRG Admin Login: PASS (Role: {r_adm.json().get('role')})")

    # Teacher
    r_tch = requests.post(f'{BASE_URL}/auth/login', json={'identifier': 'govindkush@gmail.com', 'password': 'Govind@123'})
    assert r_tch.status_code == 200, f"Teacher login failed: {r_tch.text}"
    tch_token = r_tch.json()['access_token']
    print(f"   -> GCRG Teacher Login: PASS (Role: {r_tch.json().get('role')})")

    # Student
    r_stu = requests.post(f'{BASE_URL}/auth/login', json={'identifier': 'govindkush749@gmail.com', 'password': 'Govind@123'})
    assert r_stu.status_code == 200, f"Student login failed: {r_stu.text}"
    stu_token = r_stu.json()['access_token']
    print(f"   -> GCRG Student Login: PASS (Role: {r_stu.json().get('role')})")

    # 2. Super Admin Dedicated Authentication
    print('\n[2] VERIFYING SUPER ADMIN DEDICATED AUTHENTICATION:')
    r_super = requests.post(f'{BASE_URL}/super-admin/auth/login', json={'identifier': 'superadmin@attendx.com', 'password': 'SuperAdmin@123'})
    assert r_super.status_code == 200, f"Super Admin login failed: {r_super.text}"
    super_token = r_super.json()['access_token']
    print(f"   -> Super Admin Login: PASS (Role: {r_super.json().get('role')})")

    # Invalid Super Admin credentials
    r_bad_super = requests.post(f'{BASE_URL}/super-admin/auth/login', json={'identifier': 'superadmin@attendx.com', 'password': 'WrongPassword!'})
    assert r_bad_super.status_code == 401, f"Expected 401 on wrong password, got: {r_bad_super.status_code}"
    print(f"   -> Super Admin Invalid Password Rejection: PASS (Status: 401)")

    # 3. Security & RBAC Barriers on Super Admin APIs
    print('\n[3] TESTING RBAC ACCESS BARRIERS (SUPER ADMIN APIS MUST REJECT NON-SUPERADMINS):')
    super_endpoints = [
        ('/super-admin/dashboard', 'GET', None),
        ('/super-admin/institutions', 'GET', None),
        ('/super-admin/admins', 'GET', None),
        ('/super-admin/users', 'GET', None),
        ('/super-admin/subscriptions', 'GET', None),
        ('/super-admin/analytics', 'GET', None),
        ('/super-admin/audit-logs', 'GET', None),
        ('/super-admin/settings', 'GET', None),
    ]

    for ep, method, _ in super_endpoints:
        # Test Institute Admin (Should be 403 Forbidden)
        r = requests.get(f'{BASE_URL}{ep}', headers={'Authorization': f'Bearer {adm_token}'})
        assert r.status_code == 403, f"Institute Admin accessed {ep}! Status: {r.status_code}"

        # Test Teacher (Should be 403 Forbidden)
        r = requests.get(f'{BASE_URL}{ep}', headers={'Authorization': f'Bearer {tch_token}'})
        assert r.status_code == 403, f"Teacher accessed {ep}! Status: {r.status_code}"

        # Test Student (Should be 403 Forbidden)
        r = requests.get(f'{BASE_URL}{ep}', headers={'Authorization': f'Bearer {stu_token}'})
        assert r.status_code == 403, f"Student accessed {ep}! Status: {r.status_code}"

        # Test Anonymous (Should be 401 Unauthorized)
        r = requests.get(f'{BASE_URL}{ep}')
        assert r.status_code == 401, f"Anonymous accessed {ep}! Status: {r.status_code}"

    print("   -> Hard Security Barriers: PASS (All 8 Super Admin endpoints strictly reject non-SuperAdmins with 403/401)")

    # 4. Super Admin Operations
    headers_super = {'Authorization': f'Bearer {super_token}'}
    print('\n[4] VERIFYING SUPER ADMIN FUNCTIONAL MODULES:')

    # 4.1 Dashboard
    r_dash = requests.get(f'{BASE_URL}/super-admin/dashboard', headers=headers_super)
    assert r_dash.status_code == 200
    kpis = r_dash.json()['kpis']
    print(f"   -> Overview Dashboard: PASS (Total Inst: {kpis['total_institutions']}, Students: {kpis['total_students']}, Attendance: {kpis['total_attendance_records']})")

    # 4.2 Institution Management (Create, List, Edit, Toggle Status)
    rnd = random.randint(1000, 9999)
    new_inst_payload = {
        'code': f'TEST-{rnd}',
        'name': f'Global Apex University {rnd}',
        'slug': f'apex-{rnd}',
        'address': 'Greater Noida, Uttar Pradesh, India',
        'contact_email': f'chancellor{rnd}@apex.edu',
        'contact_phone': '+91 9123456789',
        'subscription_plan': 'PROFESSIONAL',
        'max_students': 3000,
        'max_teachers': 150
    }
    r_create_inst = requests.post(f'{BASE_URL}/super-admin/institutions', json=new_inst_payload, headers=headers_super)
    assert r_create_inst.status_code == 201, f"Failed to create institution: {r_create_inst.text}"
    created_inst = r_create_inst.json()
    new_inst_id = created_inst['id']
    print(f"   -> Create Institution: PASS (ID: {new_inst_id}, Name: {created_inst['name']})")

    # Edit institution
    r_edit_inst = requests.put(
        f'{BASE_URL}/super-admin/institutions/{new_inst_id}',
        json={'name': f'Global Apex University {rnd} (Updated Campus)'},
        headers=headers_super
    )
    assert r_edit_inst.status_code == 200
    print(f"   -> Edit Institution: PASS")

    # Suspend institution
    r_susp = requests.put(f'{BASE_URL}/super-admin/institutions/{new_inst_id}/status', json={'status': 'SUSPENDED'}, headers=headers_super)
    assert r_susp.status_code == 200
    print(f"   -> Suspend Institution: PASS")

    # Reactivate institution
    r_act = requests.put(f'{BASE_URL}/super-admin/institutions/{new_inst_id}/status', json={'status': 'ACTIVE'}, headers=headers_super)
    assert r_act.status_code == 200
    print(f"   -> Reactivate Institution: PASS")

    # 4.3 Institute Admin Management (Create, Assign, Password Reset, Status Toggle)
    new_admin_payload = {
        'institution_id': new_inst_id,
        'full_name': f'Dean Rajesh {rnd}',
        'email': f'dean{rnd}@apex.edu',
        'user_code': f'APEX-ADM-{rnd}',
        'phone_number': '+91 9988776655',
        'initial_password': 'DeanPassword@123'
    }
    r_create_admin = requests.post(f'{BASE_URL}/super-admin/admins', json=new_admin_payload, headers=headers_super)
    assert r_create_admin.status_code == 201, f"Failed to create admin: {r_create_admin.text}"
    created_admin = r_create_admin.json()
    new_admin_id = created_admin['id']
    print(f"   -> Provision Institute Admin: PASS (Code: {created_admin['user_code']}, Inst: {created_admin['institution_name']})")

    # Verify newly created admin can authenticate at Main AttendX login!
    r_new_admin_login = requests.post(f'{BASE_URL}/auth/login', json={'identifier': f'dean{rnd}@apex.edu', 'password': 'DeanPassword@123'})
    assert r_new_admin_login.status_code == 200, f"New Institute Admin failed to log in: {r_new_admin_login.text}"
    print(f"   -> New Institute Admin Authentication at Main Portal: PASS (Role: {r_new_admin_login.json().get('role')})")

    # Reset Admin Password
    r_reset_pwd = requests.put(
        f'{BASE_URL}/super-admin/admins/{new_admin_id}/reset-password',
        json={'new_password': 'NewDeanPassword@456'},
        headers=headers_super
    )
    assert r_reset_pwd.status_code == 200
    print(f"   -> Reset Institute Admin Password: PASS")

    # Test login with new password
    r_new_pwd_login = requests.post(f'{BASE_URL}/auth/login', json={'identifier': f'dean{rnd}@apex.edu', 'password': 'NewDeanPassword@456'})
    assert r_new_pwd_login.status_code == 200
    print(f"   -> Authenticate with Reset Password: PASS")

    # Deactivate Admin
    r_deact_admin = requests.put(f'{BASE_URL}/super-admin/admins/{new_admin_id}/status', json={'is_active': False}, headers=headers_super)
    assert r_deact_admin.status_code == 200
    r_deact_login = requests.post(f'{BASE_URL}/auth/login', json={'identifier': f'dean{rnd}@apex.edu', 'password': 'NewDeanPassword@456'})
    assert r_deact_login.status_code == 403
    print(f"   -> Deactivate Admin Account & Login Rejection: PASS (Status: 403)")

    # 4.4 Global Users Query
    r_users = requests.get(f'{BASE_URL}/super-admin/users', headers=headers_super)
    assert r_users.status_code == 200
    print(f"   -> Global Users Query: PASS (Total Users: {r_users.json()['total']})")

    # 4.5 Subscription Tiers & Plan Upgrade
    r_subs = requests.get(f'{BASE_URL}/super-admin/subscriptions', headers=headers_super)
    assert r_subs.status_code == 200
    print(f"   -> Subscription Tiers Query: PASS (Plans: {len(r_subs.json()['plans'])})")

    r_upgrade_sub = requests.put(
        f'{BASE_URL}/super-admin/institutions/{new_inst_id}/subscription',
        json={'subscription_plan': 'ENTERPRISE', 'max_students': 8000, 'max_teachers': 400},
        headers=headers_super
    )
    assert r_upgrade_sub.status_code == 200
    print(f"   -> Upgrade Subscription Plan to ENTERPRISE: PASS")

    # 4.6 Analytics & Audit Trail
    r_analytics = requests.get(f'{BASE_URL}/super-admin/analytics', headers=headers_super)
    assert r_analytics.status_code == 200
    print(f"   -> Platform Analytics: PASS")

    r_audit = requests.get(f'{BASE_URL}/super-admin/audit-logs', headers=headers_super)
    assert r_audit.status_code == 200
    print(f"   -> Platform Audit Trail: PASS ({len(r_audit.json())} logs retrieved)")

    # 4.7 Platform Settings
    r_settings = requests.get(f'{BASE_URL}/super-admin/settings', headers=headers_super)
    assert r_settings.status_code == 200
    print(f"   -> Platform Settings: PASS (Platform: {r_settings.json()['platform_name']})")

    print('\n======================================================================')
    print('  ALL ATTENDX MULTI-TENANT & SUPER ADMIN INTEGRATION TESTS PASSED 100%! ')
    print('======================================================================')

if __name__ == '__main__':
    main()
