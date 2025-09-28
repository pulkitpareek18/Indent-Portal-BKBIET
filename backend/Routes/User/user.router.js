import express from 'express';
import {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getUsersByRole,
    getUsersByDepartment,
    getUserStatistics,
    resetUserPassword
} from '../../Controllers/User/user.controller.js';
import { authenticate } from '../../middlewares/auth.middleware..js';
import {
    requireAdmin,
    requireRoles
} from '../../middlewares/role.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get users by role (for dropdowns, etc.) - any authenticated user
router.get('/role/:role', getUsersByRole);

// Get users by department - any authenticated user
router.get('/department/:department', getUsersByDepartment);

// Admin only routes
router.post('/', requireAdmin, createUser);
router.get('/statistics', requireAdmin, getUserStatistics);
router.get('/', requireAdmin, getAllUsers);
router.get('/:id', requireAdmin, getUserById);
router.put('/:id', requireAdmin, updateUser);
router.put('/:id/reset-password', requireAdmin, resetUserPassword);
router.delete('/:id', requireAdmin, deleteUser);

export default router;