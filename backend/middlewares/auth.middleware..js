import jwt from "jsonwebtoken";
import { User } from "../Models/User/user.model.js";

// Authentication middleware
export const authenticate = async (req, res, next) => {
    try {
        let token;

        // Get token from header
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7); // Remove 'Bearer ' prefix
        }

        // Check if token exists
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided"
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Get user from database
            const user = await User.findById(decoded.id).select('-password');
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token. User not found"
                });
            }

            // Attach user to request object
            req.user = user;
            next();
            
        } catch (tokenError) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

    } catch (error) {
        console.error("Auth middleware error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Optional authentication middleware (doesn't fail if no token)
export const optionalAuth = async (req, res, next) => {
    try {
        let token;

        // Get token from header
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        // If no token, continue without user
        if (!token) {
            req.user = null;
            return next();
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Get user from database
            const user = await User.findById(decoded.id).select('-password');
            
            req.user = user || null;
            next();
            
        } catch (tokenError) {
            req.user = null;
            next();
        }

    } catch (error) {
        console.error("Optional auth middleware error:", error);
        req.user = null;
        next();
    }
};