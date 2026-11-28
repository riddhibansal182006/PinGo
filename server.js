require('dotenv').config();
const connectDB = require('./config/db');
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const Event = require('./models/Event');
const Chat = require('./models/Chat');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

const usersFile = path.join(__dirname, 'data', 'users.json');
const chatsFile = path.join(__dirname, 'data', 'chats.json');
const eventsFile = path.join(__dirname, 'data', 'events.json');

async function getCoordinates(location, city) {
    try {
        const search = encodeURIComponent(`${location}, ${city}`);
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${search}`;

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'PinGoStudentProject/1.0'
            }
        });

        if (!response.ok) {
            return { latitude: null, longitude: null };
        }

        const results = await response.json();

        if (results.length === 0) {
            return { latitude: null, longitude: null };
        }

        return {
            latitude: Number(results[0].lat),
            longitude: Number(results[0].lon)
        };
    } catch (error) {
        console.error('Could not find event coordinates:', error.message);
        return { latitude: null, longitude: null };
    }
}


app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        const normalizedEmail = email.toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            id: Date.now().toString(),
            name,
            email: normalizedEmail,
            password: hashedPassword,
            profileCompleted: false
        });

        res.status(201).json({
            message: 'Account created successfully!',
            userId: newUser.id
        });
    } catch (error) {
        console.error(error);

        if (error.code === 11000) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }

        res.status(500).json({ message: 'Something went wrong.' });
    }
});



app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        res.status(200).json({
            message: 'Login successful!',
            userId: user.id,
            name: user.name
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Something went wrong.' });
    }
});



app.get('/api/profile/:id', async (req, res) => {
    try {
        const user = await User.findOne({
            id: req.params.id
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json({
            fullName: user.fullName || user.name,
            city: user.city || '',
            interests: user.interests || '',
            bio: user.bio || '',
            profileCompleted: user.profileCompleted === true
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not load profile.' });
    }
});



app.post('/api/profile', async (req, res) => {
    try {
        const { userId, fullName, city, interests, bio } = req.body;

        if (!userId || !fullName || !city || !interests) {
            return res.status(400).json({ message: 'Please fill all required fields.' });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(404).json({ message: 'User not found. Please sign up again.' });
        }

        user.fullName = fullName;
        user.city = city;
        user.interests = interests;
        user.bio = bio || '';
        user.profileCompleted = true;

        await user.save();

        res.status(200).json({ message: 'Profile saved successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Something went wrong.' });
    }
});



app.get('/api/events', async (req, res) => {
    try {
        const city = req.query.city;

        const filter = city
            ? { city: { $regex: city, $options: 'i' } }
            : {};

        const events = await Event.find(filter).lean();

        res.status(200).json(events);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not load events.' });
    }
});



app.post('/api/events', async (req, res) => {
    try {
        const { title, city, location, date, description, userId } = req.body;

        if (!title || !city || !location || !date || !userId) {
            return res.status(400).json({ message: 'Please fill all required fields.' });
        }

        if (date < new Date().toISOString().split('T')[0]) {
            return res.status(400).json({ message: 'Event date cannot be in the past.' });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(401).json({ message: 'Please log in first.' });
        }

        if (user.profileCompleted !== true) {
            return res.status(403).json({ message: 'Please complete your profile first.' });
        }

        const coordinates = await getCoordinates(location, city);

        const newEvent = await Event.create({
            id: Date.now().toString(),
            title,
            city,
            location,
            date,
            description: description || '',
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            createdBy: userId,
            createdByName: user.fullName || user.name,
            attendees: []
        });

        res.status(201).json({
            message: coordinates.latitude !== null
                ? 'Event created successfully and pinned on the map!'
                : 'Event created successfully! We could not find this location on the map.',
            event: newEvent
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not create event.' });
    }
});



app.put('/api/events/:id', async (req, res) => {
    try {
        const { userId, title, city, location, date, description } = req.body;

        if (!title || !city || !location || !date || !userId) {
            return res.status(400).json({ message: 'Please fill all required fields.' });
        }

        if (date < new Date().toISOString().split('T')[0]) {
            return res.status(400).json({ message: 'Event date cannot be in the past.' });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(401).json({ message: 'Please log in first.' });
        }

        if (user.profileCompleted !== true) {
            return res.status(403).json({ message: 'Please complete your profile first.' });
        }

        const event = await Event.findOne({ id: req.params.id });

        if (!event) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        if (event.createdBy !== userId) {
            return res.status(403).json({ message: 'Only the creator can update this event.' });
        }

        const coordinates = await getCoordinates(location, city);

        event.title = title;
        event.city = city;
        event.location = location;
        event.date = date;
        event.description = description || '';
        event.latitude = coordinates.latitude;
        event.longitude = coordinates.longitude;

        await event.save();

        res.status(200).json({ message: 'Event updated successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not update event.' });
    }
});



app.post('/api/events/:id/join', async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Please log in first.' });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(401).json({ message: 'User not found.' });
        }

        if (user.profileCompleted !== true) {
            return res.status(403).json({ message: 'Please complete your profile first.' });
        }

        const event = await Event.findOne({ id: req.params.id });

        if (!event) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        if (!Array.isArray(event.attendees)) {
            event.attendees = [];
        }

        if (event.attendees.includes(userId)) {
            return res.status(409).json({ message: 'You have already joined this event.' });
        }

        event.attendees.push(userId);
        await event.save();

        let chat = await Chat.findOne({ eventId: event.id });

        if (!chat) {
            chat = await Chat.create({
                eventId: event.id,
                eventTitle: event.title,
                members: [userId],
                messages: []
            });
        } else {
            if (!chat.members.includes(userId)) {
                chat.members.push(userId);
            }

            await chat.save();
        }

        res.status(200).json({
            message: 'You joined the event successfully! You are now part of its group chat.'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not join event.' });
    }
});



app.delete('/api/events/:id', async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Please login first.' });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(401).json({ message: 'User not found.' });
        }

        if (user.profileCompleted !== true) {
            return res.status(403).json({ message: 'Please complete your profile first.' });
        }

        const event = await Event.findOne({ id: req.params.id });

        if (!event) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        if (event.createdBy !== userId) {
            return res.status(403).json({ message: 'Only the event creator can delete this event.' });
        }

        await Event.deleteOne({ id: req.params.id });

        res.status(200).json({ message: 'Event deleted successfully!' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not delete event.' });
    }
});


async function startServer() {
    await connectDB();


app.get('/api/chats/:userId', async (req, res) => {
    try {
        const chats = await Chat.find({
            members: req.params.userId
        });

        res.status(200).json(chats);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not load chats.' });
    }
});

app.get('/api/chats/:eventId/messages', async (req, res) => {
    try {
        const chat = await Chat.findOne({
            eventId: req.params.eventId
        });

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found.' });
        }

        res.status(200).json(chat.messages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not load messages.' });
    }
});

app.post('/api/chats/:eventId/messages', async (req, res) => {
    try {
        const { userId, message } = req.body;

        if (!userId || !message || !message.trim()) {
            return res.status(400).json({
                message: 'User and message are required.'
            });
        }

        const chat = await Chat.findOne({
            eventId: req.params.eventId
        });

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found.' });
        }

        if (!chat.members.includes(userId)) {
            return res.status(403).json({
                message: 'You are not a member of this chat.'
            });
        }

        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        chat.messages.push({
            userId,
            userName: user.fullName || user.name,
            message: message.trim(),
            createdAt: new Date()
        });

        await chat.save();

        res.status(201).json({
            message: 'Message sent successfully!',
            chatMessage: chat.messages[chat.messages.length - 1]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not send message.' });
    }
});


    app.listen(PORT, () => {
        console.log(`PinGo server running on port ${PORT}`);
    });
}

startServer();