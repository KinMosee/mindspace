import mongoose from "mongoose";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://moseskinyua:moses2060@cluster0.bjs2chi.mongodb.net/mindful-connect";

async function resetAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const adminEmail = "admin@mindspace.com";
    const newPassword = "admin123";

    // Find and update admin user
    const admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      console.log("Admin user not found, creating new one...");
      const newAdmin = new User({
        email: adminEmail,
        password: newPassword,
        fullName: "Admin User",
        role: "admin",
      });
      await newAdmin.save();
      console.log("Admin user created successfully!");
    } else {
      // Reset password
      admin.password = await bcrypt.hash(newPassword, 10);
      await admin.save();
      console.log("Admin password reset successfully!");
    }

    console.log(`\nAdmin credentials:`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${newPassword}`);

    process.exit(0);
  } catch (error) {
    console.error("Error resetting admin:", error);
    process.exit(1);
  }
}

resetAdmin();
