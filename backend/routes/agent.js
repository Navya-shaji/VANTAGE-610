const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Event = require('../models/Event');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy_key");

router.post('/investigate-all', async (req, res) => {
  try {
    const events = await Event.find({ status: 'UNREVIEWED' });
    // In a real app, this would be a background job.
    // Here we'll just return a confirmation.
    res.json({ message: `Agent investigation started for ${events.length} events.`, status: 'processing' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
