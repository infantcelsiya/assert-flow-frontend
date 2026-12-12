import api from './api';

export const authService = {
  getPublicOrganizations: async () => {
    const { data } = await api.get('/auth/organizations/public');
    return data.data.organizations;
  },
  adminRegister: async (payload) => {
    const { data } = await api.post('/auth/admin/register', payload);
    return data;
  },
  adminLogin: async (payload) => {
    const { data } = await api.post('/auth/admin/login', payload);
    return data;
  },
  userRegister: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  userLogin: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  resetPassword: async (token, payload) => {
    const { data } = await api.post(`/auth/reset-password/${token}`, payload);
    return data;
  },
  createAdminInvitation: async (payload) => {
    const { data } = await api.post('/auth/admin/invitations', payload);
    return data.data.invitation;
  },
};
