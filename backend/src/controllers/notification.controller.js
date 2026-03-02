const Notification = require("../models/Notification");

exports.myNotifications = async (req, res) => {
  const userId = req.user.userId;
  const items = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(60);
  res.json(items);
};

exports.markRead = async (req, res) => {
  const userId = req.user.userId;
  const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  await Notification.updateMany({ userId, _id: { $in: ids } }, { $set: { isRead: true } });
  res.json({ message: "Marked as read" });
};