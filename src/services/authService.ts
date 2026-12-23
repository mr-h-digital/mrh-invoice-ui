import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export interface AuthResponse {
  token: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  clientId: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  address?: string;
  password: string;
}

export interface PasswordResetRequest {
  token: string;
  newPassword: string;
}

const authApi = axios.create({ baseURL: BASE_URL });

export const authService = {
  login: (data: LoginRequest) =>
    authApi.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    authApi.post<AuthResponse>('/auth/register', data).then((r) => r.data),

  requestPasswordReset: (email: string) =>
    authApi.post('/auth/forgot-password', { email }),

  resetPassword: (data: PasswordResetRequest) =>
    authApi.post('/auth/reset-password', data),

  me: (token: string) =>
    authApi
      .get<AuthResponse>('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.data),
};
