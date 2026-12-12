import api from './api';

export const orgService = {
  getSettings: async () => (await api.get('/org/settings')).data.data.organization,
  updateSettings: async (payload) => (await api.put('/org/settings', payload)).data.data.organization,
  listDepartments: async () => (await api.get('/org/departments')).data.data.departments,
  createDepartment: async (payload) => (await api.post('/org/departments', payload)).data.data.department,
  updateDepartment: async (id, payload) => (await api.put(`/org/departments/${id}`, payload)).data.data.department,
  getDepartmentDetails: async (id) => (await api.get(`/org/departments/${id}`)).data.data,
  listEmployees: async (params = {}) => (await api.get('/org/employees', { params })).data,
  createEmployee: async (payload) => (await api.post('/org/employees', payload)).data.data.employee,
  updateEmployee: async (id, payload) => (await api.put(`/org/employees/${id}`, payload)).data.data.employee,
};

export const assetService = {
  getSummary: async () => (await api.get('/assets/summary')).data.data,
  list: async (params = {}) => (await api.get('/assets', { params })).data,
  getDetails: async (id) => (await api.get(`/assets/${id}`)).data.data,
  create: async (formData) =>
    (
      await api.post('/assets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data.data.asset,
  update: async (id, formData) =>
    (
      await api.put(`/assets/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data.data.asset,
  addStock: async (id, quantity) =>
    (await api.post(`/assets/${id}/stock`, { quantity })).data.data.asset,
};

export const allocationService = {
  list: async (params = {}) => (await api.get('/allocations', { params })).data,
  allocate: async (payload) => (await api.post('/allocations', payload)).data.data.allocation,
  returnAsset: async (id, payload) => (await api.post(`/allocations/${id}/return`, payload)).data.data.allocation,
};

export const transferService = {
  list: async (params = {}) => (await api.get('/transfers', { params })).data,
  request: async (payload) => (await api.post('/transfers', payload)).data.data.transfer,
  review: async (id, payload) => (await api.post(`/transfers/${id}/review`, payload)).data.data.transfer,
};

export const bookingService = {
  list: async (params = {}) => (await api.get('/bookings', { params })).data,
  create: async (payload) => (await api.post('/bookings', payload)).data.data.booking,
  reschedule: async (id, payload) => (await api.put(`/bookings/${id}/reschedule`, payload)).data.data.booking,
  cancel: async (id, reason = '') => (await api.post(`/bookings/${id}/cancel`, { reason })).data.data.booking,
};

export const maintenanceService = {
  list: async (params = {}) => (await api.get('/maintenance', { params })).data,
  submit: async (formData) =>
    (
      await api.post('/maintenance', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data.data.maintenance,
  review: async (id, payload) => (await api.post(`/maintenance/${id}/review`, payload)).data.data.maintenance,
  assignTechnician: async (id, payload) =>
    (await api.post(`/maintenance/${id}/assign-technician`, payload)).data.data.maintenance,
  updateProgress: async (id, payload) =>
    (await api.post(`/maintenance/${id}/progress`, payload)).data.data.maintenance,
};

export const auditService = {
  list: async () => (await api.get('/audits')).data.data.audits,
  getDetails: async (id) => (await api.get(`/audits/${id}`)).data.data.audit,
  create: async (payload) => (await api.post('/audits', payload)).data.data.audit,
  verifyItem: async (auditId, itemId, formData) =>
    (
      await api.post(`/audits/${auditId}/items/${itemId}/verify`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data.data,
  close: async (id) => (await api.post(`/audits/${id}/close`)).data.data.audit,
  markLost: async (auditId, itemId) =>
    (await api.post(`/audits/${auditId}/items/${itemId}/mark-lost`)).data.data.asset,
};

export const dashboardService = {
  getData: async () => (await api.get('/dashboard')).data.data,
};

export const reportService = {
  getReport: async (type, params = {}) => (await api.get(`/reports/${type}`, { params })).data.data,
};

export const notificationService = {
  list: async () => (await api.get('/notifications')).data.data,
  markRead: async (id) => (await api.patch(`/notifications/${id}/read`)).data.data.notification,
  markAllRead: async () => (await api.patch('/notifications/read-all')).data,
  listActivityLogs: async (params = {}) => (await api.get('/activity-logs', { params })).data,
};
