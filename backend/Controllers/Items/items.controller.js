import { Item } from "../../Models/Items/items.model.js";
import mongoose from "mongoose";

// Create a new item (Admin only)
export const createItem = async (req, res) => {
    try {
        const { name, description, category, unit, specifications } = req.body;

        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin role required"
            });
        }

        // Validation
        if (!name || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Name, description, and category are required"
            });
        }

        // Check if item with same name already exists
        const existingItem = await Item.findOne({ 
            name: { $regex: `^${name.trim()}$`, $options: 'i' } 
        });
        
        if (existingItem) {
            return res.status(409).json({
                success: false,
                message: "Item with this name already exists"
            });
        }

        // Create new item
        const newItem = new Item({
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            unit: unit?.trim() || 'Piece',
            specifications: specifications?.trim() || '',
            createdBy: req.user.id
        });

        await newItem.save();

        res.status(201).json({
            success: true,
            message: "Item created successfully",
            data: newItem
        });

    } catch (error) {
        console.error("Error creating item:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get all items with filtering and pagination
export const getAllItems = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

        // Build filter object
        const filter = {};
        if (category) filter.category = category;
        if (search) {
            filter.name = { $regex: search, $options: 'i' };
        }

        // Build sort object
        const sortObj = {};
        sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Calculate pagination
        const skip = (page - 1) * limit;

        const items = await Item.find(filter)
            .populate('createdBy', 'name email')
            .sort(sortObj)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Item.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: items,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: skip + items.length < total,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error("Error fetching items:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get item by ID
export const getItemById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(id).populate('createdBy', 'name email');
        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        res.status(200).json({
            success: true,
            data: item
        });

    } catch (error) {
        console.error("Error fetching item:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Update item
export const updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, category, unit, specifications } = req.body;

        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin role required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        // Check if new name conflicts with existing item (excluding current item)
        if (name && name.trim().toLowerCase() !== item.name.toLowerCase()) {
            const existingItem = await Item.findOne({ 
                name: { $regex: `^${name.trim()}$`, $options: 'i' },
                _id: { $ne: id }
            });
            
            if (existingItem) {
                return res.status(409).json({
                    success: false,
                    message: "Item with this name already exists"
                });
            }
        }

        // Update fields
        if (name) item.name = name.trim();
        if (description) item.description = description.trim();
        if (category) item.category = category.trim();
        if (unit !== undefined) item.unit = unit.trim() || 'Piece';
        if (specifications !== undefined) item.specifications = specifications.trim();

        await item.save();

        res.status(200).json({
            success: true,
            message: "Item updated successfully",
            data: item
        });

    } catch (error) {
        console.error("Error updating item:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Delete item
export const deleteItem = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if user has admin role
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin role required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        // Check if item is referenced in any indents
        const { Indent } = await import("../../Models/Indent/indent.model.js");
        const indentExists = await Indent.findOne({ item: id });
        if (indentExists) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete item as it is referenced in existing indents"
            });
        }

        await Item.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });

    } catch (error) {
        console.error("Error deleting item:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get items by category
export const getItemsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const { page = 1, limit = 50 } = req.query;

        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Category parameter is required"
            });
        }

        const skip = (page - 1) * limit;

        const items = await Item.find({ category })
            .populate('createdBy', 'name email')
            .sort({ name: 1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Item.countDocuments({ category });

        res.status(200).json({
            success: true,
            data: items,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: skip + items.length < total,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.error("Error fetching items by category:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Search items
export const searchItems = async (req, res) => {
    try {
        const { query, category, limit = 20 } = req.query;

        if (!query || query.trim() === '') {
            return res.status(400).json({
                success: false,
                message: "Search query is required"
            });
        }

        // Build filter object
        const filter = {
            name: { $regex: query.trim(), $options: 'i' }
        };
        
        if (category) filter.category = category;

        const items = await Item.find(filter)
            .populate('createdBy', 'name email')
            .sort({ name: 1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            data: items,
            resultsCount: items.length
        });

    } catch (error) {
        console.error("Error searching items:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get item statistics
export const getItemStatistics = async (req, res) => {
    try {
        // Check if user has admin role
        if (!['admin', 'staff'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin or staff role required"
            });
        }

        // Get total items
        const totalItems = await Item.countDocuments();

        // Get items by category
        const categoryStats = await Item.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get recently added items (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentItems = await Item.countDocuments({
            createdAt: { $gte: thirtyDaysAgo }
        });

        // Get most recent items
        const latestItems = await Item.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name category createdAt');

        res.status(200).json({
            success: true,
            data: {
                totalItems,
                recentItems,
                categoryStats,
                latestItems
            }
        });

    } catch (error) {
        console.error("Error fetching item statistics:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Bulk create items
export const bulkCreateItems = async (req, res) => {
    try {
        const { items } = req.body;

        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin role required"
            });
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Items array is required and cannot be empty"
            });
        }

        if (items.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Cannot create more than 100 items at once"
            });
        }

        // Validate each item
        const validatedItems = [];
        const errors = [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            
            if (!item.name || !item.category) {
                errors.push(`Item ${i + 1}: Name and category are required`);
                continue;
            }

            // Check for duplicate names in the batch
            const duplicateInBatch = validatedItems.find(
                vi => vi.name.toLowerCase() === item.name.trim().toLowerCase()
            );
            
            if (duplicateInBatch) {
                errors.push(`Item ${i + 1}: Duplicate name in batch - ${item.name}`);
                continue;
            }

            // Check if item already exists in database
            const existingItem = await Item.findOne({ 
                name: { $regex: `^${item.name.trim()}$`, $options: 'i' } 
            });
            
            if (existingItem) {
                errors.push(`Item ${i + 1}: Item already exists - ${item.name}`);
                continue;
            }

            validatedItems.push({
                name: item.name.trim(),
                description: item.description?.trim() || 'No description provided',
                category: item.category.trim(),
                unit: item.unit?.trim() || 'Piece',
                specifications: item.specifications?.trim() || '',
                createdBy: req.user.id
            });
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Validation errors found",
                errors
            });
        }

        // Create all items
        const createdItems = await Item.insertMany(validatedItems);

        res.status(201).json({
            success: true,
            message: `${createdItems.length} items created successfully`,
            data: createdItems
        });

    } catch (error) {
        console.error("Error bulk creating items:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};

// Get available categories
export const getCategories = async (req, res) => {
    try {
        const categories = ['stationery', 'electronics', 'furniture', 'other'];
        
        // Get count for each category
        const categoryStats = await Item.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

        const categoriesWithCounts = categories.map(category => {
            const stat = categoryStats.find(s => s._id === category);
            return {
                name: category,
                count: stat ? stat.count : 0
            };
        });

        res.status(200).json({
            success: true,
            data: categoriesWithCounts
        });

    } catch (error) {
        console.error("Error fetching categories:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};
