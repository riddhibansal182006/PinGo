
require("dotenv").config();

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const User = require("./models/user");
const Event = require("./models/Event");
const Chat = require("./models/Chat");

const dataPath = path.join(__dirname, "data");

function readData(fileName) {
    const filePath = path.join(dataPath, fileName);

    if (!fs.existsSync(filePath)) {
        return [];
    }

    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

async function migrateCollection(Model, fileName) {
    const existingCount = await Model.countDocuments();

    if (existingCount > 0) {
        console.log(`${Model.modelName}: MongoDB already has data. Skipping.`);
        return;
    }

    const data = readData(fileName);

    if (data.length === 0) {
        console.log(`${Model.modelName}: No data found in JSON.`);
        return;
    }

    await Model.insertMany(data);

    console.log(`${Model.modelName}: ${data.length} records migrated.`);
}

async function migrateData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to MongoDB.");

        await migrateCollection(User, "users.json");
        await migrateCollection(Event, "events.json");
        await migrateCollection(Chat, "chats.json");

        console.log("Migration completed.");
    } catch (error) {
        console.error("Migration failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

migrateData();
