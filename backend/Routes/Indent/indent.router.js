import express from 'express';
import {
    createIndent,
    getAllIndents,
    getIndentById,
    getIndentsForApproval,
    approveIndent,
    rejectIndent,
    getMyIndents,
    getIndentStatistics,
    updateIndent,
    deleteIndent,
    getHODsForDepartment
} from '../../Controllers/Indent/indent.controller.js';
import { authenticate } from '../../middlewares/auth.middleware..js';
import {
    requireRoles,
    requireAdmin,
    requireApprovalRole,
    requireOwnershipOrAdmin
} from '../../middlewares/role.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create indent (any authenticated user can create)
router.post('/', createIndent);

// Get all indents (admin can see all, others see limited)
router.get('/', getAllIndents);

// Get indents for current user's approval
router.get('/pending-approvals', requireApprovalRole, getIndentsForApproval);

// Get current user's indents
router.get('/my-indents', getMyIndents);

// Get indent statistics (admin, staff, management)
router.get('/statistics', requireRoles('admin', 'staff', 'principal', 'director'), getIndentStatistics);

// Get HODs for a specific department
router.get('/hods/:department', getHODsForDepartment);

// Get specific indent by ID
router.get('/:id', getIndentById);

// Update indent (only creator can update pending indents)
router.put('/:id', updateIndent);

// Delete indent (only creator can delete pending indents)
router.delete('/:id', deleteIndent);

// Approve indent (only users with approval roles)
router.post('/:id/approve', requireApprovalRole, approveIndent);

// Reject indent (only users with approval roles)
router.post('/:id/reject', requireApprovalRole, rejectIndent);

export default router;