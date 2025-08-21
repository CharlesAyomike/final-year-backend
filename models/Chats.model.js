const mongoose = require("mongoose");

const ChatsSchema = mongoose.Schema(
  {
    sender: {
      type: String,
      required: [true, "sender is required"],
    },
    content: {
      type: String,
      required: [true, "message is required"],
    },
    image: {
      type: String,
      required: [false],
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: [true, "conversation is required"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Chats", ChatsSchema);
