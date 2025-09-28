import mongoose from "mongoose";
import dotenv from "dotenv";
import { Item } from "../Models/Items/items.model.js";
import { User } from "../Models/User/user.model.js";

// Load environment variables
dotenv.config();

const migrateItems = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("Connected to MongoDB");

        // Find admin user to use as default createdBy
        const adminUser = await User.findOne({ role: 'admin' });
        if (!adminUser) {
            console.error("No admin user found. Please run the admin seeder first.");
            return;
        }

        // Find items that need migration (missing required fields)
        const itemsToUpdate = await Item.find({
            $or: [
                { description: { $exists: false } },
                { unit: { $exists: false } },
                { specifications: { $exists: false } },
                { createdBy: { $exists: false } },
                { isActive: { $exists: false } }
            ]
        });

        console.log(`Found ${itemsToUpdate.length} items to migrate`);

        if (itemsToUpdate.length === 0) {
            console.log("No items need migration.");
            return;
        }

        // Update each item with missing fields
        for (let item of itemsToUpdate) {
            const updates = {};

            if (!item.description) {
                updates.description = `Item: ${item.name}`;
            }
            if (!item.unit) {
                updates.unit = 'Piece';
            }
            if (!item.specifications) {
                updates.specifications = '';
            }
            if (!item.createdBy) {
                updates.createdBy = adminUser._id;
            }
            if (item.isActive === undefined) {
                updates.isActive = true;
            }

            await Item.findByIdAndUpdate(item._id, updates);
            console.log(`Updated item: ${item.name}`);
        }

        console.log("✅ Item migration completed successfully!");

    } catch (error) {
        console.error("❌ Error migrating items:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("Database connection closed");
    }
};

// Run the migration function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    migrateItems();
}

export default migrateItems;