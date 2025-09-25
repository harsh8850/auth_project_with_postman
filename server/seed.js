const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User"); // make sure this path is correct

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected...");

    // Clear existing users
    await User.deleteMany();

    // Create a hashed password
    const hashedPassword = await bcrypt.hash("12345", 10);

    // Insert your user
    const user = new User({
      firstName: "Harsh",
      lastName: "Verma",
      email: "harshmverma2002@gmail.com",
      password: hashedPassword,
    });

    await user.save();

    console.log("🌱 Seed user created: harshmverma2002@gmail.com / 12345");
    process.exit();
  } catch (err) {
    console.error("❌ Error seeding database:", err);
    process.exit(1);
  }
};

seed();
