export interface AdminUser {
  id: number;
  username: string | null;
  email: string;
  phoneNumber: string | null;
  role: 'USER' | 'ADMIN' | string;
  status: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface AdminUserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminUsers: number;
}
