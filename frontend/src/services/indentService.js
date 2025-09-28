import api from './api';

export const indentService = {
  // Create indent
  createIndent: async (indentData) => {
    const response = await api.post('/indents', indentData);
    return response.data;
  },

  // Get all indents
  getAllIndents: async (params = {}) => {
    const response = await api.get('/indents', { params });
    return response.data;
  },

  // Get indent by ID
  getIndentById: async (id) => {
    const response = await api.get(`/indents/${id}`);
    return response.data;
  },

  // Get user's indents
  getMyIndents: async (params = {}) => {
    const response = await api.get('/indents/my-indents', { params });
    return response.data;
  },

  // Get indents for approval
  getPendingApprovals: async (params = {}) => {
    const response = await api.get('/indents/pending-approvals', { params });
    return response.data;
  },

  // Approve indent
  approveIndent: async (id, remarks = '') => {
    const response = await api.post(`/indents/${id}/approve`, { remarks });
    return response.data;
  },

  // Reject indent
  rejectIndent: async (id, remarks) => {
    const response = await api.post(`/indents/${id}/reject`, { remarks });
    return response.data;
  },

  // Update indent
  updateIndent: async (id, indentData) => {
    const response = await api.put(`/indents/${id}`, indentData);
    return response.data;
  },

  // Delete indent
  deleteIndent: async (id) => {
    const response = await api.delete(`/indents/${id}`);
    return response.data;
  },

  // Get statistics
  getStatistics: async () => {
    const response = await api.get('/indents/statistics');
    return response.data;
  },

  // Get HODs for department
  getHODsForDepartment: async (department) => {
    const response = await api.get(`/indents/hods/${department}`);
    return response.data;
  }
};