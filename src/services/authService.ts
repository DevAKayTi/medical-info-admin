// ============================================================
// Real Auth Service — connects to /api/v1/auth
// ============================================================
import api from './api';
import type { AuthUser } from '@/types';

export interface LoginResponse {
  accessToken: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: { name: string; permissions: string[] };
    avatar?: { url: string };
    status: string;
  };
}

const mapUser = (raw: LoginResponse['user']): AuthUser => ({
  id: raw._id,
  name: raw.name,
  email: raw.email,
  role: raw.role.name as AuthUser['role'],
  avatar: raw.avatar?.url || undefined,
  permissions: raw.role.permissions,
});

export const authService = {
  login: async (credentials: { email: string; password: string }) => {
    const { data } = await api.post<{ success: boolean; data: LoginResponse }>('/auth/login', credentials);
    const { accessToken, user } = data.data;
    const mapped = mapUser(user);
    localStorage.setItem('admin_token', accessToken);
    localStorage.setItem('admin_user', JSON.stringify(mapped));
    return { token: accessToken, user: mapped };
  },

  logout: async (): Promise<void> => {
    try {
      const token = localStorage.getItem('admin_token');
      if (token) await api.post('/auth/logout');
    } catch { /* ignore */ }
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  },

  getMe: async (): Promise<AuthUser | null> => {
    try {
      const { data } = await api.get<{ success: boolean; data: LoginResponse['user'] }>('/auth/me');
      return mapUser(data.data);
    } catch {
      return null;
    }
  },

  getCurrentUser: (): AuthUser | null => {
    try {
      const raw = localStorage.getItem('admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};
