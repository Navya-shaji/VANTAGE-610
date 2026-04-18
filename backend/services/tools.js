const Event = require('../models/Event');
const DronePatrol = require('../models/DronePatrol');
const mongoose = require('mongoose');

/**
 * MCP-style Tools for the Ridgeway Intel Agent
 * These functions simulate real system integrations.
 */

const tools = {
  /**
   * Search for security event logs with filters
   */
  get_security_events: async ({ zone, type, severity }) => {
    const query = {};
    if (zone) query.zone = zone;
    if (type) query.type = type;
    if (severity) query.severity = severity;
    
    const events = await Event.find(query).sort({ timestamp: -1 }).limit(10);
    return events;
  },

  /**
   * Get specific details about an event including metadata
   */
  get_event_details: async ({ eventId }) => {
    return await Event.findOne({ eventId });
  },

  /**
   * Check drone patrol history and status for a specific area/time
   */
  get_drone_telemetry: async ({ timestamp, zone }) => {
    const query = {};
    if (zone) query['findings.areasCovered'] = zone;
    
    // Simple mock telemetry search
    const patrols = await DronePatrol.find(query).sort({ launchTime: -1 }).limit(5);
    return patrols;
  },

  /**
   * Simulates checking a personnel/badge database (MCP integration)
   */
  verify_badge_id: async ({ badgeId }) => {
    // Simulated database of employees
    const database = {
      "EMP_4421": { name: "John Miller", role: "Contractor (HVAC)", accessLevel: 2, isActive: true },
      "EMP_9920": { name: "Sarah Chen", role: "Site Security", accessLevel: 5, isActive: true },
      "EMP_0012": { name: "Unknown/Former", role: "N/A", accessLevel: 0, isActive: false }
    };
    
    return database[badgeId] || { error: "Badge ID not found in system records" };
  },

  /**
   * Get site map context (fence perimeter status, gate IDs, etc)
   */
  get_site_context: async () => {
    return {
      zones: ["Block A", "Block B", "Block C", "Storage Yard 1", "Gate 3 Perimeter"],
      criticalAssets: ["Central Server Room", "Chemical Storage", "Drone Hangar"],
      operationalStatus: "Night Mode (Active Drone Patrols)"
    };
  }
};

// Function declarations for Gemini API
const toolDeclarations = [
  {
    name: "get_security_events",
    description: "Search for security event logs with filters like zone, type, or severity.",
    parameters: {
      type: "object",
      properties: {
        zone: { type: "string", description: "The site zone (e.g., 'Block C', 'Gate 3')" },
        type: { type: "string", description: "Event type (e.g., 'FENCE_ALERT', 'BADGE_SWIPE_FAIL')" },
        severity: { type: "string", description: "Severity level (LOW, MEDIUM, HIGH, CRITICAL)" }
      }
    }
  },
  {
    name: "get_event_details",
    description: "Get comprehensive details about a specific security event ID.",
    parameters: {
      type: "object",
      properties: {
        eventId: { type: "string", description: "The unique event ID (e.g., EVT-001)" }
      },
      required: ["eventId"]
    }
  },
  {
    name: "get_drone_telemetry",
    description: "Check drone patrol logs, findings, and thermal anomalies for a specific area.",
    parameters: {
      type: "object",
      properties: {
        zone: { type: "string", description: "The zone to check for drone history" }
      }
    }
  },
  {
    name: "verify_badge_id",
    description: "Verify a badge ID against the personnel database to see identity and access level.",
    parameters: {
      type: "object",
      properties: {
        badgeId: { type: "string", description: "The badge ID to verify" }
      },
      required: ["badgeId"]
    }
  },
  {
    name: "get_site_context",
    description: "Get general information about the site layout and critical assets.",
    parameters: {
      type: "object",
      properties: {}
    }
  }
];

module.exports = { tools, toolDeclarations };
