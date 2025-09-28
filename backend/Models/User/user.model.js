import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    department: {
        type: String,
        enum: ['CSE', 'ECE', 'AI', "IT", 'ASH', 'EE', 'Other'],
        required: true,
    },
    role: {
        type: String,
        enum: ['admin', 'teacher', 'hod', 'principal', 'accountant', 'director', 'staff'],
        required: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: function() {
            return this.role !== 'admin';
        }
    }
}, { timestamps: true });

// Pre-save middleware to enforce unique roles
userSchema.pre('save', async function(next) {
    if (!this.isModified('role')) return next();
    
    const uniqueRoles = ['admin', 'director', 'principal', 'accountant'];
    if (uniqueRoles.includes(this.role)) {
        const existingUser = await mongoose.model('User').findOne({ 
            role: this.role,
            _id: { $ne: this._id }
        });
        
        if (existingUser) {
            const error = new Error(`A user with role '${this.role}' already exists`);
            error.code = 'UNIQUE_ROLE_VIOLATION';
            return next(error);
        }
    }
    next();
});

export const User = mongoose.model('User', userSchema);