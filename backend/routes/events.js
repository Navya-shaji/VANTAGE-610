const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { investigateEvent } = require('../services/agentController');

// Get all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ timestamp: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ eventId: req.params.id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger AI investigation for an event
router.post('/:id/investigate', async (req, res) => {
  try {
    const event = await Event.findOne({ eventId: req.params.id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    
    event.status = 'UNDER_REVIEW';
    await event.save();

    const analysis = await investigateEvent(req.params.id);
    
    // Parse response or save as text
    event.aiAssessment = {
      conclusion: analysis.investigation,
      reasoning: "Investigation completed via agent tools",
      confidence: 0.9,
      priority: analysis.investigation.toLowerCase().includes('high') ? 'HIGH' : 'MEDIUM',
      investigationSteps: analysis.logs || [] 
    };
    
    await event.save();
    res.json({ event, analysis: { ...analysis, logs: analysis.logs } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Update human review
router.patch('/:id/review', async (req, res) => {
  try {
    const { status, note, overrideSeverity } = req.body;
    const event = await Event.findOneAndUpdate(
      { eventId: req.params.id },
      { 
        status, 
        'humanReview.reviewed': true, 
        'humanReview.note': note,
        'humanReview.overrideSeverity': overrideSeverity,
        'humanReview.approvedAt': new Date()
      },
      { new: true }
    );
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
