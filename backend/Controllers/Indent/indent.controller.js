import { Indent } from "../../Models/Indent/indent.model.js";
import { User } from "../../Models/User/user.model.js";
import { Item } from "../../Models/Items/items.model.js";
import mongoose from "mongoose";

// Create a new indent
export const createIndent = async (req, res) => {
    try {
        const { item, quantity, generalRemarks } = req.body;
        const requestedBy = req.user.id; // Assuming user is attached to request via middleware
        const requesterRole = req.user.role;
        const requesterDepartment = req.user.department;

        // Validate if item exists
        const itemExists = await Item.findById(item);
        if (!itemExists) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        // Determine initial approval level based on requester's role
        let initialApprovalLevel;
        let initialStatus = 'pending';

        if (requesterRole === 'director') {
            // Director's indents might be auto-approved or need special handling
            initialApprovalLevel = null;
            initialStatus = 'approved'; // Auto-approve director's indents
        } else if (requesterRole === 'teacher') {
            // For teachers, find the HOD of their department
            const departmentHOD = await Indent.findHODForDepartment(requesterDepartment);
            if (!departmentHOD) {
                return res.status(400).json({
                    success: false,
                    message: `No HOD found for department: ${requesterDepartment}. Please contact admin.`
                });
            }
            initialApprovalLevel = 'hod';
            initialStatus = 'pending';
        } else {
            // For other roles (hod, principal, accountant)
            const indent = new Indent({ item, quantity, requestedBy, department: requesterDepartment });
            initialApprovalLevel = indent.getInitialApprovalLevel(requesterRole);
            initialStatus = initialApprovalLevel ? 'pending' : 'approved';
        }

        // Create new indent
        const newIndent = new Indent({
            item,
            quantity,
            requestedBy,
            department: requesterDepartment,
            generalRemarks,
            currentApprovalLevel: initialApprovalLevel,
            status: initialStatus
        });

        await newIndent.save();

        // Populate item and requestedBy details
        await newIndent.populate([
            { path: 'item', select: 'name category' },
            { path: 'requestedBy', select: 'name email department role' }
        ]);

        res.status(201).json({
            success: true,
            message: "Indent created successfully",
            data: newIndent,
            nextApprover: initialApprovalLevel ? `Waiting for ${initialApprovalLevel.toUpperCase()} approval` : 'Auto-approved'
        });

    } catch (error) {
        console.error("Error creating indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get all indents (with filtering options)
export const getAllIndents = async (req, res) => {
    try {
        const { status, currentApprovalLevel, requestedBy, page = 1, limit = 10 } = req.query;
        
        // Build filter object
        const filter = {};
        if (status) filter.status = status;
        if (currentApprovalLevel) filter.currentApprovalLevel = currentApprovalLevel;
        if (requestedBy) filter.requestedBy = requestedBy;

        // Calculate pagination
        const skip = (page - 1) * limit;

        const indents = await Indent.find(filter)
            .populate('item', 'name category')
            .populate('requestedBy', 'name email department role')
            .populate('approvalWorkflow.teacher.approvedBy', 'name email role')
            .populate('approvalWorkflow.hod.approvedBy', 'name email role')
            .populate('approvalWorkflow.principal.approvedBy', 'name email role')
            .populate('approvalWorkflow.accountant.approvedBy', 'name email role')
            .populate('approvalWorkflow.director.approvedBy', 'name email role')
            .populate('rejectedBy', 'name email role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Indent.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: indents,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: skip + indents.length < total,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error("Error fetching indents:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get indent by ID
export const getIndentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid indent ID"
            });
        }

        const indent = await Indent.findById(id)
            .populate('item', 'name category')
            .populate('requestedBy', 'name email department role')
            .populate('approvalWorkflow.teacher.approvedBy', 'name email role')
            .populate('approvalWorkflow.hod.approvedBy', 'name email role')
            .populate('approvalWorkflow.principal.approvedBy', 'name email role')
            .populate('approvalWorkflow.accountant.approvedBy', 'name email role')
            .populate('approvalWorkflow.director.approvedBy', 'name email role')
            .populate('rejectedBy', 'name email role');

        if (!indent) {
            return res.status(404).json({
                success: false,
                message: "Indent not found"
            });
        }

        res.status(200).json({
            success: true,
            data: indent
        });

    } catch (error) {
        console.error("Error fetching indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get indents for current user's approval level
export const getIndentsForApproval = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;
        const userDepartment = req.user.department;
        const { page = 1, limit = 10 } = req.query;

        // Map user roles to approval levels
        const roleToLevel = {
            'teacher': 'teacher',
            'hod': 'hod',
            'principal': 'principal',
            'accountant': 'accountant',
            'director': 'director'
        };

        const approvalLevel = roleToLevel[userRole];
        if (!approvalLevel) {
            return res.status(403).json({
                success: false,
                message: "User role not authorized for approvals"
            });
        }

        // Build filter based on role
        let filter = {
            currentApprovalLevel: approvalLevel,
            status: { $in: ['pending', 'in_progress'] },
            [`approvalWorkflow.${approvalLevel}.status`]: 'pending'
        };

        // For HODs, only show indents from their department(s)
        if (userRole === 'hod') {
            filter.department = userDepartment;
        }

        const skip = (page - 1) * limit;

        const indents = await Indent.find(filter)
            .populate('item', 'name category')
            .populate('requestedBy', 'name email department role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Indent.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: indents,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: skip + indents.length < total,
                hasPrev: page > 1
            },
            message: userRole === 'hod' ? 
                `Showing indents for ${userDepartment} department` : 
                `Showing indents for ${approvalLevel} approval`
        });

    } catch (error) {
        console.error("Error fetching indents for approval:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Approve indent at current level
export const approveIndent = async (req, res) => {
    try {
        const { id } = req.params;
        const { remarks } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid indent ID"
            });
        }

        const indent = await Indent.findById(id)
            .populate('requestedBy', 'role department');
        if (!indent) {
            return res.status(404).json({
                success: false,
                message: "Indent not found"
            });
        }

        // Check if indent is already approved or rejected
        if (indent.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: "Indent is already fully approved"
            });
        }

        if (indent.status === 'rejected') {
            return res.status(400).json({
                success: false,
                message: "Indent is already rejected"
            });
        }

        // Map user roles to approval levels
        const roleToLevel = {
            'teacher': 'teacher',
            'hod': 'hod',
            'principal': 'principal',
            'accountant': 'accountant',
            'director': 'director'
        };

        const approvalLevel = roleToLevel[userRole];
        if (!approvalLevel) {
            return res.status(403).json({
                success: false,
                message: "User role not authorized for approvals"
            });
        }

        // Check if user can approve at current level
        if (indent.currentApprovalLevel !== approvalLevel) {
            return res.status(403).json({
                success: false,
                message: `Indent is currently at ${indent.currentApprovalLevel} level, but user is ${approvalLevel}`
            });
        }

        // For HODs, check if they can approve this department's indent
        if (userRole === 'hod' && indent.department !== req.user.department) {
            return res.status(403).json({
                success: false,
                message: `You can only approve indents from ${req.user.department} department`
            });
        }

        // Check if already approved at this level
        if (indent.approvalWorkflow[approvalLevel].status === 'approved') {
            return res.status(400).json({
                success: false,
                message: `Indent is already approved at ${approvalLevel} level`
            });
        }

        // Approve at current level (pass requester's role for proper hierarchy)
        const requesterRole = indent.requestedBy.role;
        indent.approveAtCurrentLevel(userId, remarks, requesterRole);
        await indent.save();

        // Populate the updated indent
        await indent.populate([
            { path: 'item', select: 'name category' },
            { path: 'requestedBy', select: 'name email department role' },
            { path: `approvalWorkflow.${approvalLevel}.approvedBy`, select: 'name email role' }
        ]);

        res.status(200).json({
            success: true,
            message: `Indent approved at ${approvalLevel} level successfully`,
            data: indent
        });

    } catch (error) {
        console.error("Error approving indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Reject indent at current level
export const rejectIndent = async (req, res) => {
    try {
        const { id } = req.params;
        const { remarks } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid indent ID"
            });
        }

        if (!remarks || remarks.trim() === '') {
            return res.status(400).json({
                success: false,
                message: "Remarks are required for rejection"
            });
        }

        const indent = await Indent.findById(id);
        if (!indent) {
            return res.status(404).json({
                success: false,
                message: "Indent not found"
            });
        }

        // Check if indent is already approved or rejected
        if (indent.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: "Cannot reject an approved indent"
            });
        }

        if (indent.status === 'rejected') {
            return res.status(400).json({
                success: false,
                message: "Indent is already rejected"
            });
        }

        // Map user roles to approval levels
        const roleToLevel = {
            'teacher': 'teacher',
            'hod': 'hod',
            'principal': 'principal',
            'accountant': 'accountant',
            'director': 'director'
        };

        const approvalLevel = roleToLevel[userRole];
        if (!approvalLevel) {
            return res.status(403).json({
                success: false,
                message: "User role not authorized for approvals"
            });
        }

        // Check if user can reject at current level
        if (indent.currentApprovalLevel !== approvalLevel) {
            return res.status(403).json({
                success: false,
                message: `Indent is currently at ${indent.currentApprovalLevel} level, but user is ${approvalLevel}`
            });
        }

        // For HODs, check if they can reject this department's indent
        if (userRole === 'hod' && indent.department !== req.user.department) {
            return res.status(403).json({
                success: false,
                message: `You can only reject indents from ${req.user.department} department`
            });
        }

        // Reject at current level
        indent.rejectAtCurrentLevel(userId, remarks);
        await indent.save();

        // Populate the updated indent
        await indent.populate([
            { path: 'item', select: 'name category' },
            { path: 'requestedBy', select: 'name email department role' },
            { path: 'rejectedBy', select: 'name email role' }
        ]);

        res.status(200).json({
            success: true,
            message: `Indent rejected at ${approvalLevel} level`,
            data: indent
        });

    } catch (error) {
        console.error("Error rejecting indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get indents created by current user
export const getMyIndents = async (req, res) => {
    try {
        const userId = req.user.id;
        const { status, page = 1, limit = 10 } = req.query;

        const filter = { requestedBy: userId };
        if (status) filter.status = status;

        const skip = (page - 1) * limit;

        const indents = await Indent.find(filter)
            .populate('item', 'name category')
            .populate('requestedBy', 'name email department role')
            .populate('rejectedBy', 'name email role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Indent.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: indents,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: skip + indents.length < total,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error("Error fetching user indents:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get dashboard statistics
export const getIndentStatistics = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        // Get basic counts
        const totalIndents = await Indent.countDocuments();
        const pendingIndents = await Indent.countDocuments({ status: 'pending' });
        const inProgressIndents = await Indent.countDocuments({ status: 'in_progress' });
        const approvedIndents = await Indent.countDocuments({ status: 'approved' });
        const rejectedIndents = await Indent.countDocuments({ status: 'rejected' });

        // Get user-specific counts
        const myIndents = await Indent.countDocuments({ requestedBy: userId });

        // Get counts for user's approval level (if applicable)
        const roleToLevel = {
            'teacher': 'teacher',
            'hod': 'hod',
            'principal': 'principal',
            'accountant': 'accountant',
            'director': 'director'
        };

        let pendingForMyApproval = 0;
        const approvalLevel = roleToLevel[userRole];
        if (approvalLevel) {
            pendingForMyApproval = await Indent.countDocuments({
                currentApprovalLevel: approvalLevel,
                status: { $in: ['pending', 'in_progress'] },
                [`approvalWorkflow.${approvalLevel}.status`]: 'pending'
            });
        }

        // Get monthly statistics (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyStats = await Indent.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    count: { $sum: 1 },
                    approved: {
                        $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] }
                    }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    total: totalIndents,
                    pending: pendingIndents,
                    inProgress: inProgressIndents,
                    approved: approvedIndents,
                    rejected: rejectedIndents
                },
                userSpecific: {
                    myIndents,
                    pendingForMyApproval
                },
                monthlyStats
            }
        });

    } catch (error) {
        console.error("Error fetching indent statistics:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Update indent (only for pending indents by the creator)
export const updateIndent = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, generalRemarks } = req.body;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid indent ID"
            });
        }

        const indent = await Indent.findById(id);
        if (!indent) {
            return res.status(404).json({
                success: false,
                message: "Indent not found"
            });
        }

        // Check if user is the creator
        if (indent.requestedBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the creator can update the indent"
            });
        }

        // Check if indent is still pending
        if (indent.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: "Only pending indents can be updated"
            });
        }

        // Update fields
        if (quantity !== undefined) indent.quantity = quantity;
        if (generalRemarks !== undefined) indent.generalRemarks = generalRemarks;

        await indent.save();

        await indent.populate([
            { path: 'item', select: 'name category' },
            { path: 'requestedBy', select: 'name email department role' }
        ]);

        res.status(200).json({
            success: true,
            message: "Indent updated successfully",
            data: indent
        });

    } catch (error) {
        console.error("Error updating indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Delete indent (only for pending indents by the creator)
export const deleteIndent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid indent ID"
            });
        }

        const indent = await Indent.findById(id);
        if (!indent) {
            return res.status(404).json({
                success: false,
                message: "Indent not found"
            });
        }

        // Check if user is the creator
        if (indent.requestedBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the creator can delete the indent"
            });
        }

        // Check if indent is still pending
        if (indent.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: "Only pending indents can be deleted"
            });
        }

        await Indent.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Indent deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting indent:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get HODs for a specific department
export const getHODsForDepartment = async (req, res) => {
    try {
        const { department } = req.params;

        if (!department) {
            return res.status(400).json({
                success: false,
                message: "Department parameter is required"
            });
        }

        const hods = await User.find({ 
            role: 'hod',
            department: department 
        }).select('name email department');

        res.status(200).json({
            success: true,
            data: hods,
            message: `HODs for ${department} department`
        });

    } catch (error) {
        console.error("Error fetching HODs for department:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};
