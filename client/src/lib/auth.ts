import { User } from '@shared/schema';

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('auth_token');
};

export const getAuthUser = (): User | null => {
  const userStr = localStorage.getItem('auth_user');
  return userStr ? JSON.parse(userStr) : null;
};

export const setAuthUser = (user: User): void => {
  localStorage.setItem('auth_user', JSON.stringify(user));
};

export const removeAuthUser = (): void => {
  localStorage.removeItem('auth_user');
};

export const isAdmin = (user: User | null): boolean => {
  return user?.role === 'admin';
};

export const isStaff = (user: User | null): boolean => {
  return user?.role === 'admin' || user?.role === 'staff';
};

export const logout = (): void => {
  removeAuthToken();
  removeAuthUser();
};
