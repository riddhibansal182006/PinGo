
const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
    eventId: {
        type: String,
        required: true,
        unique: true
    },
    eventTitle: String,
    members: {
        type: [String],
        default: []
    },
    messages: {
        type: [mongoose.Schema.Types.Mixed],
        default: []
    }
});

module.exports = mongoose.model("Chat", chatSchema, "chats");
