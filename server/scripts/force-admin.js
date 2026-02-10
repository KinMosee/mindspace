import mongoose from "mongoose";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://moseskinyua:moses2060@cluster0.bjs2chi.mongodb.net/mindful-connect";

async function forceCreateAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const adminEmail = "admin@mindspace.com";
    const adminPassword = "admin123";

    // Delete existing admin
    await User.deleteOne({ email: adminEmail });
    console.log("Deleted existing admin (if any)");

    // Create new admin with pre-hashed password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = new User({
      email: adminEmail,
      password: hashedPassword,
      fullName: "Admin User",
      role: "admin",
    });

    await admin.save();
    console.log("Admin user created successfully!");

    // Verify
    const verifyAdmin = await User.findOne({ email: adminEmail });
    if (verifyAdmin) {
      const isValid = await bcrypt.compare(adminPassword, verifyAdmin.password);
      console.log(`Password valid: ${isValid}`);
      console.log(`User role: ${verifyAdmin.role}`);
    }

    console.log(`\nAdmin credentials:`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

forceCreateAdmin();
