const Connection = require("../models/Connection");
const User = require("../models/User");
const Notification = require("../models/Notification");

exports.sendRequest = async (req, res) => {
  try {
    const myId = req.user.userId;
    const { recipientId } = req.body;

    if (!recipientId) return res.status(400).json({ message: "recipientId is required" });
    if (recipientId === myId) return res.status(400).json({ message: "You cannot add yourself" });

    const recipient = await User.findById(recipientId);
    if (!recipient) return res.status(404).json({ message: "Recipient not found" });

    const existing = await Connection.findOne({
      $or: [
        { requester: myId, recipient: recipientId },
        { requester: recipientId, recipient: myId },
      ],
    });

    if (existing) {
      if (existing.status === "accepted") return res.status(409).json({ message: "Already friends" });
      if (existing.status === "pending") return res.status(409).json({ message: "Request already pending" });
      await Connection.deleteOne({ _id: existing._id }); // allow re-request after reject
    }

    const reqDoc = await Connection.create({ requester: myId, recipient: recipientId, status: "pending" });

    await Notification.create({
      userId: recipientId,
      type: "friend_request",
      title: "New friend request",
      message: "Someone sent you a friend request",
      meta: { requestId: reqDoc._id.toString() },
    });

    res.status(201).json({ message: "Friend request sent", request: reqDoc });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.incomingRequests = async (req, res) => {
  const myId = req.user.userId;
  const requests = await Connection.find({ recipient: myId, status: "pending" })
    .populate("requester", "fullName email uniqueId role university faculty");
  res.json(requests);
};

exports.respondRequest = async (req, res) => {
  const myId = req.user.userId;
  const { requestId } = req.params;
  const { action } = req.body;

  if (!["accept", "reject"].includes(action)) {
    return res.status(400).json({ message: "action must be accept or reject" });
  }

  const reqDoc = await Connection.findById(requestId);
  if (!reqDoc) return res.status(404).json({ message: "Request not found" });
  if (reqDoc.recipient.toString() !== myId) return res.status(403).json({ message: "Not allowed" });

  reqDoc.status = action === "accept" ? "accepted" : "rejected";
  await reqDoc.save();

  res.json({ message: `Request ${reqDoc.status}`, request: reqDoc });
};

exports.myFriends = async (req, res) => {
  const myId = req.user.userId;

  const connections = await Connection.find({
    status: "accepted",
    $or: [{ requester: myId }, { recipient: myId }],
  })
    .populate("requester", "fullName email uniqueId role university faculty")
    .populate("recipient", "fullName email uniqueId role university faculty");

  const friends = connections.map((c) => {
    const isMeRequester = c.requester._id.toString() === myId;
    return isMeRequester ? c.recipient : c.requester;
  });

  res.json(friends);
};

exports.removeFriend = async (req, res) => {
  const myId = req.user.userId;
  const { friendId } = req.params;

  const deleted = await Connection.findOneAndDelete({
    status: "accepted",
    $or: [
      { requester: myId, recipient: friendId },
      { requester: friendId, recipient: myId },
    ],
  });

  if (!deleted) return res.status(404).json({ message: "Friend connection not found" });
  res.json({ message: "Friend removed" });
};