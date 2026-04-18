const express = require('express');
const router = express.Router();
const Briefing = require('../models/Briefing');
const Event = require('../models/Event');
const DronePatrol = require('../models/DronePatrol');

router.get('/latest', async (req, res) => {
  try {
    const briefing = await Briefing.findOne().sort({ createdAt: -1 });
    res.json(briefing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/generate', async (req, res) => {
  try {
    const reviewedEvents = await Event.find({ 'humanReview.reviewed': true });
    const latestDrone = await DronePatrol.findOne().sort({ launchTime: -1 });
    
    const briefing = new Briefing({
      briefingId: `BRF-${Date.now()}`,
      date: new Date(),
      status: 'DRAFT',
      executiveSummary: "Night operations summary for Nisha. Site status: SECURE. 3 major events investigated. 1 escalation pending.",
      droneStatus: {
        patrolId: latestDrone?.patrolId,
        summary: latestDrone?.findings?.summary,
        coverage: latestDrone?.findings?.areasCovered
      },
      findings: reviewedEvents.map(e => ({
        eventId: e.eventId,
        title: e.type,
        priority: e.humanReview.overrideSeverity || e.severity,
        conclusion: e.aiAssessment?.conclusion || "Manual review completed."
      }))
    });
    
    await briefing.save();
    res.json(briefing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
