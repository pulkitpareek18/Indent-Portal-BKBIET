import mongoose from "mongoose";

const indentSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    department: {
        type: String,
        enum: ['CSE', 'ECE', 'AI', "IT", 'ASH', 'EE', 'Other'],
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'in_progress'],
        default: 'pending',
    },
    // Current approval level in the hierarchy
    currentApprovalLevel: {
        type: String,
        enum: ['teacher', 'hod', 'principal', 'accountant', 'director'],
        default: 'teacher',
    },
    // Approval workflow tracking
    approvalWorkflow: {
        teacher: {
            approvedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            approvedAt: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            remarks: {
                type: String,
            }
        },
        hod: {
            approvedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            approvedAt: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            remarks: {
                type: String,
            }
        },
        principal: {
            approvedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            approvedAt: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            remarks: {
                type: String,
            }
        },
        accountant: {
            approvedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            approvedAt: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            remarks: {
                type: String,
            }
        },
        director: {
            approvedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
            approvedAt: {
                type: Date,
            },
            status: {
                type: String,
                enum: ['pending', 'approved', 'rejected'],
                default: 'pending',
            },
            remarks: {
                type: String,
            }
        }
    },
    // Final rejection details (if rejected at any level)
    rejectedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    rejectedAt: {
        type: Date,
    },
    rejectionLevel: {
        type: String,
        enum: ['teacher', 'hod', 'principal', 'accountant', 'director'],
    },
    // General remarks for the entire indent
    generalRemarks: {
        type: String,
    },
}, { timestamps: true });

// Method to get the next approval level based on requester's role
indentSchema.methods.getNextApprovalLevel = function(requesterRole) {
    // Define hierarchy based on who created the indent
    let hierarchy;
    
    switch(requesterRole) {
        case 'teacher':
            hierarchy = ['teacher', 'hod', 'principal', 'accountant', 'director'];
            break;
        case 'hod':
            hierarchy = ['hod', 'principal', 'accountant', 'director'];
            break;
        case 'principal':
            hierarchy = ['principal', 'accountant', 'director'];
            break;
        case 'accountant':
            hierarchy = ['accountant', 'director'];
            break;
        case 'director':
            hierarchy = ['director'];
            break;
        default:
            hierarchy = ['teacher', 'hod', 'principal', 'accountant', 'director'];
    }
    
    const currentIndex = hierarchy.indexOf(this.currentApprovalLevel);
    return currentIndex < hierarchy.length - 1 ? hierarchy[currentIndex + 1] : null;
};

// Method to get the initial approval level based on requester's role
indentSchema.methods.getInitialApprovalLevel = function(requesterRole) {
    switch(requesterRole) {
        case 'teacher':
            return 'hod'; // Teacher's indent goes to HOD first
        case 'hod':
            return 'principal'; // HOD's indent goes to principal
        case 'principal':
            return 'accountant'; // Principal's indent goes to accountant
        case 'accountant':
            return 'director'; // Accountant's indent goes to director
        case 'director':
            return null; // Director's indent is auto-approved or needs special handling
        default:
            return 'hod';
    }
};

// Static method to find HOD for a specific department
indentSchema.statics.findHODForDepartment = async function(department) {
    const { User } = await import('../User/user.model.js');
    
    // Find HOD who handles this department
    // An HOD can handle multiple departments, so we look for HODs in the same department
    // or we could have a separate HOD-Department mapping table for more flexibility
    const hod = await User.findOne({ 
        role: 'hod',
        department: department 
    });
    
    return hod;
};

// Method to check if indent is fully approved
indentSchema.methods.isFullyApproved = function() {
    const levels = ['teacher', 'hod', 'principal', 'accountant', 'director'];
    return levels.every(level => this.approvalWorkflow[level].status === 'approved');
};

// Method to approve at current level and move to next
indentSchema.methods.approveAtCurrentLevel = function(userId, remarks = '', requesterRole) {
    this.approvalWorkflow[this.currentApprovalLevel].approvedBy = userId;
    this.approvalWorkflow[this.currentApprovalLevel].approvedAt = new Date();
    this.approvalWorkflow[this.currentApprovalLevel].status = 'approved';
    this.approvalWorkflow[this.currentApprovalLevel].remarks = remarks;
    
    const nextLevel = this.getNextApprovalLevel(requesterRole);
    if (nextLevel) {
        this.currentApprovalLevel = nextLevel;
        this.status = 'in_progress';
    } else {
        this.status = 'approved';
    }
};

// Method to reject at current level
indentSchema.methods.rejectAtCurrentLevel = function(userId, remarks = '') {
    this.approvalWorkflow[this.currentApprovalLevel].status = 'rejected';
    this.approvalWorkflow[this.currentApprovalLevel].remarks = remarks;
    this.rejectedBy = userId;
    this.rejectedAt = new Date();
    this.rejectionLevel = this.currentApprovalLevel;
    this.status = 'rejected';
};

export const Indent = mongoose.model('Indent', indentSchema);