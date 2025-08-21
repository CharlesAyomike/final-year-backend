const express = require("express");
const router = express.Router();

const {
  createConversation,
  addChat,
  getConversation,
  getChatInConversation,
  text2Image,
  Image2Text,
} = require("../controllers/conversationController");
const upload = require("../config/multer");
const { authorized } = require("../middleware/authorizeMw");

router.route("/create-conversation").post(authorized, createConversation);
router.route("/add-chat").post(authorized, addChat);
router.route("/get-conversations/:type").get(authorized, getConversation);
router.route("/texttoimage").post(authorized, text2Image);
router
  .route("/imagetotext")
  .post(authorized, upload.single("image"), Image2Text);

router
  .route("/get-chat-conversations/:conversationId")
  .get(authorized, getChatInConversation);

module.exports = router;
