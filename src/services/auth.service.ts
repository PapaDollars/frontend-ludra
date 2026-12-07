import api, { setTokens, clearTokens } from '@/lib/api';

export interface LoginPayload {
  emailOrPhone: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: 'user' | 'landlord';
  city?: string;
}

export const authService = {
  async sendCode(email: string) {
    return api.post('/auth/send-code', { email }, { auth: false });
  },

  async verifyEmailCode(email: string, code: string) {
    const res = await api.post('/auth/register', { verifyOnly: true, email, code }, { auth: false });
    return res.data;
  },

  async login(payload: LoginPayload) {
    const res = await api.post('/auth/login', payload, { auth: false });
    setTokens(res.data.accessToken, res.data.refreshToken);
    return res.data;
  },

  async register(payload: RegisterPayload) {
    const res = await api.post('/auth/register', payload, { auth: false });
    setTokens(res.data.accessToken, res.data.refreshToken);
    return res.data;
  },

  async logout() {
    // Ferme seulement la session de cet appareil (les autres appareils restent connectés)
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
    try { await api.post('/auth/logout', refreshToken ? { refreshToken } : undefined); } catch { /* ignore */ }
    clearTokens();
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async forgotPassword(email: string) {
    return api.post('/auth/forgot-password', { email }, { auth: false });
  },

  async resetPassword(token: string, password: string, confirmPassword: string) {
    return api.post('/auth/reset-password', { token, password, confirmPassword }, { auth: false });
  },

  async uploadAvatar(file: File) {
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await api.post('/users/profile/avatar', fd);
    return res.data as { avatar: string };
  },

  async updateProfile(data: { name?: string; phone?: string; city?: string; whatsapp?: string }) {
    const res = await api.put('/users/profile', data);
    return res.data;
  },

  async requestDeletion() {
    const res = await api.post('/users/request-deletion');
    return res.data;
  },

  async cancelDeletion() {
    const res = await api.post('/users/cancel-deletion');
    return res.data;
  },
};
