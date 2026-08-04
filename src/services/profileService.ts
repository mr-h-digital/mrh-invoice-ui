import api from './api';

export interface UserProfile {
  email: string;
  role: 'ADMIN' | 'CLIENT';
  clientId: string | null;
  companyName: string | null;
  contactName: string | null;
  phone: string | null;
  address: string | null;
}

export const profileService = {
  getMyProfile: () =>
    api.get<UserProfile>('/profile/me').then((r) => r.data),

  updateMyProfile: (data: {
    email?: string;
    companyName?: string;
    contactName?: string;
    phone?: string;
    address?: string;
  }) =>
    api.patch<UserProfile>('/profile/me', data).then((r) => r.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
};
