const mongoose = require('mongoose');
const Event = require('../models/Event');
const DronePatrol = require('../models/DronePatrol');
const Briefing = require('../models/Briefing');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ridgeway_intel';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Event.deleteMany({});
    await DronePatrol.deleteMany({});
    await Briefing.deleteMany({});

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const nightStart = new Date(yesterday.setHours(22, 0, 0, 0));
    
    // 1. The "Fence Alert" near Gate 3
    const fenceAlert = await Event.create({
      eventId: 'EVT-1001',
      type: 'FENCE_ALERT',
      severity: 'HIGH',
      timestamp: new Date(new Date(nightStart).setHours(23, 15)),
      zone: 'Gate 3 Perimeter',
      location: { lat: 12.9716, lng: 77.5946, label: "Fence Section 4B" },
      metadata: { sensorId: 'SNS-882', duration: '12s', vibrationLevel: 'High' }
    });

    // 2. The "Vehicle Path" near storage yard
    const vehiclePath = await Event.create({
      eventId: 'EVT-1002',
      type: 'VEHICLE_DETECTED',
      severity: 'MEDIUM',
      timestamp: new Date(new Date(nightStart).setHours(23, 18)),
      zone: 'Storage Yard 1',
      location: { lat: 12.9720, lng: 77.5950, label: "Entry Point Alpha" },
      metadata: { lpr: 'KA-01-MJ-9920', vehicleType: 'Pickup Truck', speed: '22km/h' }
    });

    // 3. Failed Badge Swipes
    const badgeFail = await Event.create({
      eventId: 'EVT-1003',
      type: 'BADGE_SWIPE_FAIL',
      severity: 'MEDIUM',
      timestamp: new Date(new Date(nightStart).setHours(0, 45)),
      zone: 'Block C South Entry',
      location: { lat: 12.9710, lng: 77.5960, label: "Main Door C1" },
      metadata: { badgeId: 'EMP_0012', attempts: 3, terminalId: 'TRM-09' }
    });

    // 4. Drone Patrol Route
    const dronePatrol = await DronePatrol.create({
      patrolId: 'DRN-501',
      callsign: 'NIGHTHAWK-1',
      route: 'Perimeter Alpha + Block C',
      status: 'COMPLETE',
      launchTime: new Date(new Date(nightStart).setHours(1, 15)),
      landTime: new Date(new Date(nightStart).setHours(1, 45)),
      durationMinutes: 30,
      launchLocation: { lat: 12.9700, lng: 77.5940, label: "Drone Hangar" },
      pathCoordinates: [
        [12.9700, 77.5940],
        [12.9716, 77.5946],
        [12.9720, 77.5950],
        [12.9710, 77.5960],
        [12.9700, 77.5940]
      ],
      findings: {
        thermalAnomalies: 1,
        areasCovered: ['Gate 3 Perimeter', 'Storage Yard 1', 'Block C'],
        summary: "Thermal spike detected near Storage Yard 1 at 01:22. Visual check showed cooling engine block of a parked truck. Fence near Gate 3 appears secure but has minor debris."
      }
    });

    console.log('✅ Seed data successfully injected into Ridgeway Intel Database');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
