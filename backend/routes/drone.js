const express = require('express');
const router = express.Router();
const DronePatrol = require('../models/DronePatrol');

router.get('/', async (req, res) => {
  try {
    const patrols = await DronePatrol.find().sort({ launchTime: -1 });
    res.json(patrols);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger a new follower-up mission (simulation)
router.post('/mission', async (req, res) => {
  try {
    const { zone, eventId } = req.body;
    const newMission = new DronePatrol({
      patrolId: `DRN-${Math.floor(1000 + Math.random() * 9000)}`,
      callsign: "VIGIL-9",
      route: `Reactive sweep - ${zone}`,
      launchTime: new Date(),
      status: 'IN_PROGRESS',
      missionType: 'FOLLOW_UP',
      triggeredBy: [eventId]
    });
    await newMission.save();
    res.json(newMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
