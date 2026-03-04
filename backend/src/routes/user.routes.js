const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const { searchUsers } = require("../controllers/user.controller");

router.get("/search", auth, searchUsers);

module.exports = router;