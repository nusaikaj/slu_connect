const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const c = require("../controllers/chat.controller");

router.post("/dm", auth, c.getOrCreateDM);
router.get("/conversations-with-users", auth, c.myConversationsWithUsers);
router.get("/messages/:conversationId", auth, c.getMessages);
router.post("/messages", auth, upload.single("file"), c.createMessage);
router.post("/delivered/:conversationId", auth, c.markConversationDelivered);
router.post("/read/:conversationId", auth, c.markConversationRead);
router.get("/messages/:conversationId/search", auth, c.searchMessages);

module.exports = router;