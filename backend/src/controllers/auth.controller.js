const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const generateUniqueId = require("../utils/generateId");

// ============================
// REGISTER
// ============================
exports.register = async (req, res) => {
  try {
    const { role, fullName, email, password, university, faculty, year } = req.body;

    // Basic validation
    if (!role || !fullName || !email || !password || !university || !faculty) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!["student", "lecturer"].includes(role)) {
      return res.status(400).json({ message: "Role must be student or lecturer" });
    }

    if (role === "student" && (year === undefined || year === null)) {
      return res.status(400).json({ message: "Year is required for students" });
    }

    // Normalize email
    const cleanEmail = String(email).trim().toLowerCase();

    // Check existing user
    const exists = await User.findOne({ email: cleanEmail }).lean();
    if (exists) return res.status(409).json({ message: "Email already exists" });

    // Create unique ID + hash password
    const uniqueId = await generateUniqueId(role);
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      uniqueId,
      role,
      fullName: String(fullName).trim(),
      email: cleanEmail,
      passwordHash,
      university: String(university).trim(),
      faculty: String(faculty).trim(),
      year: role === "student" ? year : undefined,
    });

    return res.status(201).json({
      message: "Registered successfully",
      user: {
        id: user._id,
        uniqueId: user.uniqueId,
        role: user.role,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ============================
// LOGIN
// ============================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET not set in .env" });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      message: "Login success",
      token,
      user: {
        id: user._id,
        uniqueId: user.uniqueId,
        role: user.role,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ============================
// ME (Protected)
// ============================
exports.me = async (req, res) => {
  try {
    // auth.middleware sets req.user from JWT
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "No/invalid token" });
    }

    // Prevent invalid ObjectId issues
    if (!mongoose.Types.ObjectId.isValid(req.user.userId)) {
      return res.status(400).json({ message: "Invalid userId in token" });
    }

    const user = await User.findById(req.user.userId)
      .select("-passwordHash")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json(user);
  } catch (err) {
    console.error("ME ERROR:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};