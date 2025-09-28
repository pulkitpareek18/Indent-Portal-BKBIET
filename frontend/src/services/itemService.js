import api from './api';

export const itemService = {
  // Get all items
  getAllItems: async (params = {}) => {
    const response = await api.get('/items', { params });
    // Backend returns { success: true, data: items, pagination: {...} }
    return response.data;
  },

  // Get item by ID
  getItemById: async (id) => {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  // Search items
  searchItems: async (params = {}) => {
    const response = await api.get('/items/search', { params });
    return response.data;
  },

  // Get items by category
  getItemsByCategory: async (category, params = {}) => {
    const response = await api.get(`/items/category/${category}`, { params });
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('/items/categories');
    return response.data;
  },

  // Create item (admin/staff)
  createItem: async (itemData) => {
    const response = await api.post('/items', itemData);
    return response.data;
  },

  // Update item (admin/staff)
  updateItem: async (id, itemData) => {
    const response = await api.put(`/items/${id}`, itemData);
    return response.data;
  },

  // Delete item (admin)
  deleteItem: async (id) => {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  },

  // Bulk create items (admin/staff)
  bulkCreateItems: async (itemsData) => {
    const response = await api.post('/items/bulk', itemsData);
    return response.data;
  },

  // Get statistics (admin/staff)
  getStatistics: async () => {
    const response = await api.get('/items/admin/statistics');
    return response.data;
  }
};