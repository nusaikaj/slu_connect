const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");
const c = require("../controllers/qa.controller");

// ✅ create question with optional file
router.post("/questions", auth, upload.single("file"), c.createQuestion);

// list / details
router.get("/questions", auth, c.listQuestions);
router.get("/questions/:id", auth, c.getQuestion);

// answers
router.post("/questions/:id/answers", auth, c.addAnswer);

// ✅ delete question
router.delete("/questions/:id", auth, c.deleteQuestion);

module.exports = router;