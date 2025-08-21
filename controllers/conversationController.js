const asyncHandler = require("express-async-handler");
const Conversation = require("../models/Conversation.model");
const Chats = require("../models/Chats.model");
const { chatMode, textToImage, imagetoText } = require("../config/ai.config");
const cloudinary = require("cloudinary").v2;

//@desc use to  chat
//@route POST /api/imagetotext
//@not protected
//@access everyone
const Image2Text = asyncHandler(async (req, res) => {
  const { conversationId, content } = req.body;

  const image = req.file;

  if (!image) {
    res.status(400);
    throw new Error("image is required");
  }

  if (!conversationId || !content) {
    return res
      .status(400)
      .json({ error: "conversationId and content required" });
  }

  await cloudinary.uploader.upload(
    image.path,
    { public_id: `${image.filename}` },
    (error, result) => {
      if (error) {
        res.status(400);
        throw new Error("unable to upload image");
      }
    }
  );

  // Generate
  const newImgUrl = cloudinary.url(`${image.filename}`, {
    Crop: "fill",
    secure: true,
    width: 700,
    height: 700,
  });

  const aiReply = await imagetoText(content, newImgUrl);

  if (aiReply.type === "error") {
    res.status(400);
    throw new Error(aiReply.message);
  }

  // save ai reply in cloudinary b4 saving in db

  const user = await Chats.create({
    conversation: conversationId,
    sender: "user",
    image: newImgUrl,
    content,
  });

  const ai = await Chats.create({
    conversation: conversationId,
    sender: "assistant",
    content: aiReply.message,
  });

  if (user && ai) {
    res.status(200).json({ assistant: aiReply.message });
  } else {
    res.status(400);
    throw new Error("unable to get response from AI");
  }
});

//@desc use to  chat
//@route POST /api/texttoimage
//@not protected
//@access everyone
const text2Image = asyncHandler(async (req, res) => {
  const { conversationId, content } = req.body;

  if (!conversationId || !content)
    return res
      .status(400)
      .json({ error: "conversationId and content required" });

  const aiReply = await textToImage(content);

  if (aiReply.type === "error") {
    res.status(400);
    throw new Error(aiReply.message);
  }

  // save ai reply in cloudinary b4 saving in db

  const user = await Chats.create({
    conversation: conversationId,
    sender: "user",
    content,
  });

  const ai = await Chats.create({
    conversation: conversationId,
    sender: "assistant",
    content: aiReply.message,
  });

  if (user && ai) {
    res.status(200).json({ assistant: aiReply });
  } else {
    res.status(400);
    throw new Error("unable to get response from AI");
  }
});

//@desc use to  chat
//@route POST /api/chat
//@not protected
//@access everyone
const addChat = asyncHandler(async (req, res) => {
  const { conversationId, content } = req.body;
  if (!conversationId || !content)
    return res
      .status(400)
      .json({ error: "conversationId and content required" });

  const allConversation = await Chats.find({ conversation: conversationId });

  let forModel;
  if (allConversation.length === 0) {
    forModel = content;
  } else {
    allChats = allConversation.map((item) => {
      return {
        role: item.sender,
        content: item.content,
      };
    });

    forModel = [...allChats, { role: "user", content }];
  }

  const aiReply = await chatMode(forModel);

  const user = await Chats.create({
    conversation: conversationId,
    sender: "user",
    content,
  });

  const ai = await Chats.create({
    conversation: conversationId,
    sender: "assistant",
    content: aiReply,
  });

  if (user && ai) {
    res.status(200).json({ assistant: aiReply });
  } else {
    res.status(400);
    throw new Error("unable to get response from AI");
  }
});

//@desc use to create conversation
//@route POST /api/conversation
//@not protected
//@access everyone
const createConversation = asyncHandler(async (req, res) => {
  const { type } = req.body;
  const conversation = await Conversation.create({
    owner: req.user._id,
    type,
  });

  if (conversation) {
    res.status(200).json({ conversationId: conversation._id });
  } else {
    res.status(400);
    throw new Error("unable to create conversation");
  }
});

//@desc use to get all chat in a conversation
//@route get /api/get-chat-conversation
//@not protected
//@access everyone
const getChatInConversation = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  const allConversation = await Chats.find({ conversation: conversationId });

  if (allConversation) {
    res.status(200).json({ chats: allConversation });
  } else {
    throw new Error("Unable to get all chats in this conversation");
  }
});

//@desc use to get all conversation for one user
//@route get /api/get-conversation
//@not protected
//@access everyone
const getConversation = asyncHandler(async (req, res) => {
  const { type } = req.params;

  let conversations = await Conversation.find({
    owner: req.user._id,
    type,
  }).sort({ createdAt: -1 });

  if (conversations.length === 0) {
    await Conversation.create({
      owner: req.user._id,
      type,
    });
    conversations = await Conversation.find({ owner: req.user._id, type }).sort(
      { createdAt: -1 }
    );
  }

  if (conversations.length > 0) {
    res.status(200).json({ conversations });
  } else {
    res.status(400);
    throw new Error("Unable to create or fetch conversation");
  }
});

module.exports = {
  createConversation,
  getConversation,
  getChatInConversation,
  text2Image,
  Image2Text,
  addChat,
};
