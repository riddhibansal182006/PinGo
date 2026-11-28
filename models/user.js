
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    fullName: String,
    city: String,
    interests: String,
    bio: String,
    profileCompleted: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model("User", userSchema, "users");
