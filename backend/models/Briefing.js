const mongoose = require('mongoose');

const FindingSchema = new mongoose.Schema({
  eventId: String,
  title: String,
  priority: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW', 'CLEARED'] },
  confidence: Number,
  conclusion: String,
  reasoning: String,
  recommendedAction: String,
  status: { type: String, enum: ['ESCALATE', 'REVIEW_REQUIRED', 'CLEARED', 'FOLLOW_UP'], default: 'REVIEW_REQUIRED' },
  humanApproved: { type: Boolean, default: false },
  humanNote: String,
  humanOverride: String
});

const BriefingSchema = new mongoose.Schema({
  briefingId: { type: String, unique: true, required: true },
  date: { type: Date, required: true },
  preparedBy: String,
  approvedBy: String,
  status: {
    type: String,
    enum: ['DRAFT', 'UNDER_REVIEW', 'APPROVED', 'SHARED'],
    default: 'DRAFT'
  },
  executiveSummary: String,
  findings: [FindingSchema],
  droneStatus: {
    patrolId: String,
    summary: String,
    coverage: [String],
    result: String
  },
  recommendedActions: [String],
  followUpItems: [String],
  clearedItems: [String],
  agentSummary: String,
  generatedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  sharedAt: Date,
  viewedBy: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Briefing', BriefingSchema);
