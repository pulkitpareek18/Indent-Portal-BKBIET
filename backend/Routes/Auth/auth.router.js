import express from 'express';
import {
    loginUser,
    getCurrentUser,
    updateProfile,
    changePassword,
    logoutUser
} from '../../Controllers/User/user.controller.js';
import { authenticate } from '../../middlewares/auth.middleware..js';

const router = express.Router();

// Public routes
router.post('/login', loginUser);

// Protected routes
router.use(authenticate); // All routes below require authentication

router.get('/me', getCurrentUser);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.post('/logout', logoutUser);

export default router;