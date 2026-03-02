const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const c = require("../controllers/connection.controller");

router.post("/request", auth, c.sendRequest);
router.get("/incoming", auth, c.incomingRequests);
router.post("/respond/:requestId", auth, c.respondRequest);
router.get("/friends", auth, c.myFriends);
router.delete("/friends/:friendId", auth, c.removeFriend);

module.exports = router;