import type { AuthUser, LoginCredentials } from '@/types';

const MOCK_USERS: AuthUser[] = [
  { id: '1', name: 'Ahmed Al-Rashidi', email: 'admin@medisource.com', role: 'admin', avatar: 'https://i.pravatar.cc/150?u=admin' },
  { id: '2', name: 'Sarah Johnson',    email: 'editor@medisource.com', role: 'editor', avatar: 'https://i.pravatar.cc/150?u=editor' },
  { id: '3', name: 'Omar Hassan',      email: 'manager@medisource.com', role: 'manager', avatar: 'https://i.pravatar.cc/150?u=manager' },
];

export const authService = {
  login: async (credentials: LoginCredentials): Promise<{ token: string; user: AuthUser }> => {
    await new Promise((r) => setTimeout(r, 800));
    const user = MOCK_USERS.find((u) => u.email === credentials.email);
    if (!user || credentials.password !== 'admin123') {
      throw new Error('Invalid email or password');
    }
    const token = `mock-jwt-${user.id}-${Date.now()}`;
    return { token, user };
  },

  logout: async (): Promise<void> => {
    await new Promise((r) => setTimeout(r, 200));
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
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
