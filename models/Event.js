
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    description: String,
    latitude: Number,
    longitude: Number,
    createdBy: {
        type: String,
        required: true
    },
    createdByName: String,
    attendees: {
        type: [String],
        default: []
    }
});

module.exports = mongoose.model("Event", eventSchema, "events");
