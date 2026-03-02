const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    uniqueId: { type: String, unique: true, index: true },
    role: { type: String, enum: ["student", "lecturer"], required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    university: { type: String, required: true },
    faculty: { type: String, required: true },
    year: { type: Number },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);