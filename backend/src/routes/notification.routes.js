const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const c = require("../controllers/notification.controller");

router.get("/", auth, c.myNotifications);
router.post("/read", auth, c.markRead);

module.exports = router;