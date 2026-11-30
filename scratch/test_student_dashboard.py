import requests

# 1. Login as Rahul Verma
res = requests.post('http://127.0.0.1:8000/api/v1/auth/login', json={
    'identifier': 'rahul.verma@gcrg.edu.in',
    'password': 'Student@123'
})
data = res.json()
token = data['access_token']
headers = {'Authorization': f'Bearer {token}'}

print(f"Logged in as: {data['full_name']} ({data['role']})")

# 2. Get /me
me_res = requests.get('http://127.0.0.1:8000/api/v1/auth/me', headers=headers)
print(f"GET /auth/me: {me_res.status_code}")
print(f"   Me details: {me_res.json().get('details')}")

# 3. Get /analytics/dashboard
a_res = requests.get('http://127.0.0.1:8000/api/v1/analytics/dashboard', headers=headers)
print(f"GET /analytics/dashboard: {a_res.status_code}")

# 4. Get /timetable/my
t_res = requests.get('http://127.0.0.1:8000/api/v1/timetable/my', headers=headers)
print(f"GET /timetable/my: {t_res.status_code}")
if t_res.status_code == 200:
    print(f"   Timetable entries count: {len(t_res.json())}")

# 5. Get /attendance/history
h_res = requests.get('http://127.0.0.1:8000/api/v1/attendance/history', headers=headers)
print(f"GET /attendance/history: {h_res.status_code}")
