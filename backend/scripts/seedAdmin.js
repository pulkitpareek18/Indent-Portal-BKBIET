import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "../Models/User/user.model.js";

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("Connected to MongoDB");

        // Check if admin already exists
        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            console.log("Admin user already exists:", existingAdmin.email);
            return;
        }

        // Get admin credentials from environment variables
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        const adminName = process.env.ADMIN_NAME;

        if (!adminEmail || !adminPassword || !adminName) {
            throw new Error("Admin credentials not found in environment variables");
        }

        // Hash the admin password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

        // Create admin user
        const admin = new User({
            name: adminName,
            email: adminEmail.toLowerCase().trim(),
            password: hashedPassword,
            department: 'Other',
            role: 'admin'
        });

        await admin.save();
        console.log("Admin user created successfully:");
        console.log("Email:", adminEmail);
        console.log("Password:", adminPassword);
        console.log("Please change the default password after first login.");

    } catch (error) {
        console.error("Error seeding admin user:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("Database connection closed");
    }
};

// Run the seed function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    seedAdmin();
}

export default seedAdmin;