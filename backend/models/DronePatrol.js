const mongoose = require('mongoose');

const WaypointSchema = new mongoose.Schema({
  lat: Number,
  lng: Number,
  label: String,
  timestamp: Date,
  thermalAnomaly: { type: Boolean, default: false },
  notes: String
});

const DronePatrolSchema = new mongoose.Schema({
  patrolId: { type: String, unique: true, required: true },
  callsign: { type: String, required: true },
  route: { type: String, required: true },
  status: {
    type: String,
    enum: ['PLANNED', 'IN_PROGRESS', 'COMPLETE', 'ABORTED'],
    default: 'COMPLETE'
  },
  launchTime: { type: Date, required: true },
  landTime: { type: Date },
  durationMinutes: Number,
  launchLocation: {
    lat: Number,
    lng: Number,
    label: String
  },
  waypoints: [WaypointSchema],
  pathCoordinates: [[Number]],  // Array of [lat, lng] pairs for polyline
  findings: {
    thermalAnomalies: { type: Number, default: 0 },
    visualAnomalies: { type: Number, default: 0 },
    areasCovered: [String],
    summary: String
  },
  missionType: {
    type: String,
    enum: ['SCHEDULED', 'REACTIVE', 'FOLLOW_UP'],
    default: 'SCHEDULED'
  },
  triggeredBy: [String],  // event IDs that triggered this patrol
  batteryStart: Number,
  batteryEnd: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DronePatrol', DronePatrolSchema);
