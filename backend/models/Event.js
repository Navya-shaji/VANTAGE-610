const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  eventId: { type: String, unique: true, required: true },
  type: {
    type: String,
    enum: ['FENCE_ALERT', 'VEHICLE_DETECTED', 'BADGE_SWIPE_FAIL', 'MOTION_SENSOR', 'VEHICLE_EXIT', 'DRONE_ALERT', 'CAMERA_TRIGGER'],
    required: true
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  timestamp: { type: Date, required: true },
  endTimestamp: { type: Date },
  zone: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    label: { type: String }
  },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: {
    type: String,
    enum: ['UNREVIEWED', 'CLEARED', 'ESCALATED', 'UNDER_REVIEW', 'FOLLOW_UP'],
    default: 'UNREVIEWED'
  },
  aiAssessment: {
    conclusion: String,
    confidence: Number,
    reasoning: String,
    priority: String
  },
  humanReview: {
    reviewed: { type: Boolean, default: false },
    reviewedBy: String,
    note: String,
    overrideSeverity: String,
    approvedAt: Date
  },
  relatedEventIds: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);
