import express from 'express';
import authRouter from './Auth/auth.router.js';
import userRouter from './User/user.router.js';
import indentRouter from './Indent/indent.router.js';
import itemsRouter from './Items/items.router.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'API is running successfully',
        timestamp: new Date().toISOString()
    });
});

// API routes
router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/indents', indentRouter);
router.use('/items', itemsRouter);

// 404 handler for undefined routes
router.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

export default router;