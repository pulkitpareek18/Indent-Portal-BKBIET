// Role-based access control middleware

// Check if user has any of the specified roles
export const requireRoles = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check if user is authenticated
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            // Check if user has required role
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. Required roles: ${allowedRoles.join(', ')}`
                });
            }

            next();
        } catch (error) {
            console.error("Role middleware error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };
};

// Specific role middlewares
export const requireAdmin = requireRoles('admin');
export const requireAdminOrStaff = requireRoles('admin', 'staff');
export const requireTeacher = requireRoles('teacher');
export const requireHOD = requireRoles('hod');
export const requirePrincipal = requireRoles('principal');
export const requireAccountant = requireRoles('accountant');
export const requireDirector = requireRoles('director');

// Approval role middleware (for indent approval workflow)
export const requireApprovalRole = requireRoles('teacher', 'hod', 'principal', 'accountant', 'director');

// Management roles (can manage items, users, etc.)
export const requireManagementRole = requireRoles('admin', 'staff', 'principal', 'director');

// Check if user owns the resource or is admin
export const requireOwnershipOrAdmin = (resourceUserIdPath = 'requestedBy') => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            // Admin can access everything
            if (req.user.role === 'admin') {
                return next();
            }

            // Get the resource user ID from the request object
            let resourceUserId;
            
            // Check if it's from params (like user ID in URL)
            if (req.params.id && req.route.path.includes(':id')) {
                resourceUserId = req.params.id;
            }
            // Check if it's from body or query
            else if (req.body && req.body[resourceUserIdPath]) {
                resourceUserId = req.body[resourceUserIdPath];
            }
            else if (req.query && req.query[resourceUserIdPath]) {
                resourceUserId = req.query[resourceUserIdPath];
            }

            // If no resource user ID found, let the route handler deal with it
            if (!resourceUserId) {
                return next();
            }

            // Check ownership
            if (resourceUserId.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You can only access your own resources"
                });
            }

            next();
        } catch (error) {
            console.error("Ownership middleware error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };
};

// Check if user belongs to specific department (for department-level access)
export const requireDepartment = (...allowedDepartments) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            // Admin can access everything
            if (req.user.role === 'admin') {
                return next();
            }

            if (!allowedDepartments.includes(req.user.department)) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. Required departments: ${allowedDepartments.join(', ')}`
                });
            }

            next();
        } catch (error) {
            console.error("Department middleware error:", error);
            res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };
};