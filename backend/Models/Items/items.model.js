import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
        // Removed enum to allow flexible categories
    },
    unit: {
        type: String,
        default: 'Piece',
        trim: true
    },
    specifications: {
        type: String,
        trim: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

// Add text index for searching
itemSchema.index({
    name: 'text',
    description: 'text',
    category: 'text',
    specifications: 'text'
});

export const Item = mongoose.model('Item', itemSchema);