const Counter = require("../models/Counter");

module.exports = async function generateUniqueId(role) {
  const year = new Date().getFullYear();
  const prefix = role === "student" ? "SLU-STU" : "SLU-LEC";

  const counter = await Counter.findOneAndUpdate(
    { name: role },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true }
  );

  const serial = String(counter.sequence).padStart(6, "0");
  return `${prefix}-${year}-${serial}`;
};