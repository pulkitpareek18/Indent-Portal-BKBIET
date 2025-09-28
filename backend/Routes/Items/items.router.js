import express from 'express';
import {
    createItem,
    getAllItems,
    getItemById,
    updateItem,
    deleteItem,
    getItemsByCategory,
    searchItems,
    getItemStatistics,
    bulkCreateItems,
    getCategories
} from '../../Controllers/Items/items.controller.js';
import { authenticate, optionalAuth } from '../../middlewares/auth.middleware..js';
import {
    requireAdmin,
    requireAdminOrStaff,
    requireRoles
} from '../../middlewares/role.middleware.js';

const router = express.Router();

// Public routes (or with optional auth)
router.get('/categories', getCategories);
router.get('/search', optionalAuth, searchItems);
router.get('/category/:category', optionalAuth, getItemsByCategory);
router.get('/', optionalAuth, getAllItems);
router.get('/:id', optionalAuth, getItemById);

// Protected routes - require authentication
router.use(authenticate);

// Admin-only item management
router.post('/', requireAdmin, createItem);
router.put('/:id', requireAdmin, updateItem);
router.post('/bulk', requireAdmin, bulkCreateItems);

// Only admin can delete items
router.delete('/:id', requireAdmin, deleteItem);

// Statistics for management roles
router.get('/admin/statistics', requireRoles('admin', 'staff', 'principal', 'director'), getItemStatistics);

export default router;