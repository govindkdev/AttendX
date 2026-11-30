import type {
  AuthResponse,
  SuperAdminUser,
  DashboardData,
  Institution,
  InstituteAdmin,
  GlobalUser,
  SubscriptionsData,
  PlatformAnalyticsData,
  AuditLogEntry,
  PlatformSettings,
  InstitutionStatus,
  SubscriptionPlan
} from '@/types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');
const TOKEN_KEY = 'attendx_superadmin_token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  data?: any;
  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearToken();
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    throw new ApiError('Super Admin session expired. Please log in again.', 401);
  }

  if (!response.ok) {
    let errDetail = 'Request failed';
    try {
      const errJson = await response.json();
      errDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errDetail = response.statusText;
    }
    throw new ApiError(errDetail, response.status);
  }

  if (response.headers.get('content-type')?.includes('application/json')) {
    return (await response.json()) as T;
  }
  return (await response.text()) as unknown as T;
}

export const api = {
  // Auth
  login: (data: { identifier: string; password: string }) =>
    request<AuthResponse>('/super-admin/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () => request<SuperAdminUser>('/super-admin/auth/me'),

  logout: async () => {
    clearToken();
  },

  // Dashboard
  getDashboard: () => request<DashboardData>('/super-admin/dashboard'),

  // Institutions
  getInstitutions: (params?: { status_filter?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status_filter) q.append('status_filter', params.status_filter);
    if (params?.search) q.append('search', params.search);
    const queryString = q.toString() ? `?${q.toString()}` : '';
    return request<Institution[]>(`/super-admin/institutions${queryString}`);
  },

  getInstitution: (id: number) => request<Institution>(`/super-admin/institutions/${id}`),

  createInstitution: (data: {
    code: string;
    name: string;
    slug: string;
    address?: string;
    contact_email?: string;
    contact_phone?: string;
    subscription_plan: SubscriptionPlan;
    max_students: number;
    max_teachers: number;
  }) =>
    request<Institution>('/super-admin/institutions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateInstitution: (id: number, data: Partial<Institution>) =>
    request<{ message: string; id: number }>(`/super-admin/institutions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  toggleInstitutionStatus: (id: number, status: InstitutionStatus) =>
    request<{ message: string; status: string }>(`/super-admin/institutions/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  // Institute Admins
  getAdmins: (institution_id?: number) => {
    const qs = institution_id ? `?institution_id=${institution_id}` : '';
    return request<InstituteAdmin[]>(`/super-admin/admins${qs}`);
  },

  createAdmin: (data: {
    institution_id: number;
    full_name: string;
    email: string;
    user_code?: string;
    phone_number?: string;
    initial_password: string;
  }) =>
    request<InstituteAdmin>('/super-admin/admins', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  toggleAdminStatus: (adminId: number, is_active: boolean) =>
    request<{ message: string }>(`/super-admin/admins/${adminId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ is_active }),
    }),

  resetAdminPassword: (adminId: number, new_password: string) =>
    request<{ message: string }>(`/super-admin/admins/${adminId}/reset-password`, {
      method: 'PUT',
      body: JSON.stringify({ new_password }),
    }),

  // Global Users
  getUsers: (params?: { institution_id?: number; role_filter?: string; search?: string; skip?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.institution_id) q.append('institution_id', String(params.institution_id));
    if (params?.role_filter) q.append('role_filter', params.role_filter);
    if (params?.search) q.append('search', params.search);
    if (params?.skip !== undefined) q.append('skip', String(params.skip));
    if (params?.limit !== undefined) q.append('limit', String(params.limit));
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<{ total: number; items: GlobalUser[] }>(`/super-admin/users${qs}`);
  },

  // Subscriptions
  getSubscriptions: () => request<SubscriptionsData>('/super-admin/subscriptions'),

  updateSubscription: (instId: number, data: { subscription_plan: SubscriptionPlan; subscription_expires_at?: string; max_students?: number; max_teachers?: number }) =>
    request<{ message: string; plan: string }>(`/super-admin/institutions/${instId}/subscription`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Analytics
  getAnalytics: () => request<PlatformAnalyticsData>('/super-admin/analytics'),

  // Audit Logs
  getAuditLogs: (params?: { action?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.action) q.append('action', params.action);
    if (params?.limit) q.append('limit', String(params.limit));
    const qs = q.toString() ? `?${q.toString()}` : '';
    return request<AuditLogEntry[]>(`/super-admin/audit-logs${qs}`);
  },

  // Settings
  getSettings: () => request<PlatformSettings>('/super-admin/settings'),

  updateSettings: (data: Record<string, any>) =>
    request<{ message: string; data: Record<string, any> }>('/super-admin/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
