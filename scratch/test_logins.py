import requests

def test_login(ident, pwd, role_expected):
    r = requests.post('http://127.0.0.1:8000/api/v1/auth/login', json={'identifier': ident, 'password': pwd})
    print(f"Login {ident} -> Status {r.status_code}")
    if r.status_code == 200:
        data = r.json()
        print(f"   SUCCESS: role={data.get('role')}, full_name={data.get('full_name')}, user_code={data.get('user_code')}")
    else:
        print(f"   FAILED: {r.text}")

print("=== TESTING CAMPUS LOGINS ===")
test_login("rahul.verma@gcrg.edu.in", "Student@123", "STUDENT")
test_login("STU-001", "Student@123", "STUDENT")
test_login("2026CSE001", "Student@123", "STUDENT")
test_login("rajesh.kumar@gcrg.edu.in", "Teacher@123", "TEACHER")
test_login("FAC-001", "Teacher@123", "TEACHER")
test_login("EMP-001", "Teacher@123", "TEACHER")
test_login("admin@gcrg.edu.in", "Admin@123", "ADMIN")
test_login("ADM-001", "Admin@123", "ADMIN")

print("\n=== TESTING SUPER ADMIN LOGIN ===")
r_sup = requests.post('http://127.0.0.1:8000/api/v1/super-admin/auth/login', json={'identifier': 'superadmin@attendx.com', 'password': 'SuperAdmin@123'})
print(f"Super Admin Login -> Status {r_sup.status_code}")
if r_sup.status_code == 200:
    print(f"   SUCCESS: role={r_sup.json().get('role')}, name={r_sup.json().get('full_name')}")
else:
    print(f"   FAILED: {r_sup.text}")
