export interface SuperAdminUser {
  id: number;
  user_code: string;
  full_name: string;
  email: string;
  role: 'SUPER_ADMIN';
  phone_number?: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  user_code: string;
  full_name: string;
  email: string;
  role: string;
  must_change_password: boolean;
}

export type InstitutionStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';
export type SubscriptionPlan = 'FREE' | 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';

export interface Institution {
  id: number;
  code: string;
  name: string;
  slug: string;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
  status: InstitutionStatus;
  subscription_plan: SubscriptionPlan;
  subscription_expires_at?: string;
  max_students: number;
  max_teachers: number;
  stats?: {
    students: number;
    teachers: number;
    admins: number;
  };
  admins?: Array<{
    id: number;
    user_code: string;
    full_name: string;
    email: string;
    is_active: boolean;
  }>;
  created_at: string;
  updated_at: string;
}

export interface InstituteAdmin {
  id: number;
  user_code: string;
  full_name: string;
  email: string;
  phone_number?: string;
  institution_id: number;
  institution_name: string;
  institution_code: string;
  is_active: boolean;
  created_at: string;
}

export interface GlobalUser {
  id: number;
  user_code: string;
  full_name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT';
  institution_id?: number;
  institution_name?: string;
  phone_number?: string;
  is_active: boolean;
  created_at: string;
}

export interface AuditLogEntry {
  id: number;
  actor_id?: number;
  actor_role: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details: string;
  ip_address?: string;
  timestamp: string;
}

export interface DashboardData {
  kpis: {
    total_institutions: number;
    active_institutions: number;
    suspended_institutions: number;
    total_students: number;
    total_teachers: number;
    total_admins: number;
    total_attendance_records: number;
  };
  subscription_stats: Record<string, number>;
  recent_activities: AuditLogEntry[];
  institutions_summary: Array<{
    id: number;
    code: string;
    name: string;
    slug: string;
    status: InstitutionStatus;
    subscription_plan: SubscriptionPlan;
    created_at: string;
  }>;
}

export interface SubscriptionsData {
  plans: Array<{
    name: string;
    price: string;
    student_limit: number;
    teacher_limit: number;
    features: string[];
  }>;
  distribution: Record<string, number>;
  subscriptions: Array<{
    institution_id: number;
    institution_name: string;
    institution_code: string;
    plan: SubscriptionPlan;
    status: InstitutionStatus;
    max_students: number;
    active_students: number;
    utilization_percent: number;
    expires_at?: string;
  }>;
}

export interface PlatformAnalyticsData {
  summary: {
    institutions: number;
    users: number;
    attendance_total: number;
  };
  verification_methods: Record<string, number>;
  institutions_ranking: Array<{
    name: string;
    code: string;
    students: number;
    attendance_records: number;
  }>;
}

export interface PlatformSettings {
  platform_name: string;
  platform_version: string;
  environment: string;
  maintenance_mode: boolean;
  allow_new_registrations: boolean;
  default_free_limit_students: number;
  jwt_expiry_hours: number;
  support_email: string;
  system_status: string;
}
