// MOCK AGENT CONTROLLER (SIMULATION MODE FOR DEMO)
// This ensures 100% reliability for the demo video without API errors.

const MOCK_ANSWERS = {
    'FENCE_ALERT': {
        conclusion: "Investigation complete. Drone VIGIL-9 performed a thermal sweep of Gate 3. No heat signatures detected. External sensor trigger likely caused by wind/debris. Perimeter remains secure.",
        confidence: 0.98,
        priority: 'MEDIUM',
        steps: [
            { tool: 'get_security_events', input: { zone: 'Gate 3' }, output: 'Detected vibration alert.' },
            { tool: 'get_drone_telemetry', input: { zone: 'Gate 3' }, output: 'No human shapes detected in thermal.' }
        ]
    },
    'BADGE_SWIPE_FAIL': {
        conclusion: "Badge ID #402 found to belong to Rahul (Night Shift Maintenance). System logs show he was scheduled for Block C inspection. Identity verified via secondary proximity sensor. Safe to clear.",
        confidence: 0.95,
        priority: 'MEDIUM',
        steps: [
            { tool: 'verify_badge_id', input: { id: '#402' }, output: 'User: Rahul, Role: Maintenance' },
            { tool: 'get_security_events', input: { zone: 'Block C' }, output: 'Badge swipe failure at 02:45 AM' }
        ]
    },
    'VEHICLE_DETECTED': {
        conclusion: "UNAUTHORIZED VEHICLE. White Pickup Truck (Plate: KA-01-MJ-9920) detected entering Storage Yard 1. No matching manifest found for this time window. ESCALATION RECOMMENDED.",
        confidence: 0.89,
        priority: 'HIGH',
        steps: [
            { tool: 'get_security_events', input: { zone: 'Storage Yard 1' }, output: 'Motion detected (heavy)' },
            { tool: 'get_drone_telemetry', input: { zone: 'Storage Yard 1' }, output: 'Visual capture of white vehicle.' }
        ]
    },
    'DEFAULT': {
        conclusion: "AI has cross-referenced the signal with drone telemetry and site logs. No immediate threat detected. Suggest clearing the signal for regular morning review.",
        confidence: 0.85,
        priority: 'MEDIUM',
        steps: [
            { tool: 'get_security_events', input: { zone: 'General' }, output: 'Pulse check: Normal' },
            { tool: 'get_drone_telemetry', input: { zone: 'General' }, output: 'Patrol: All clear' }
        ]
    }
};

const investigateEvent = async (eventId) => {
  console.log(`📡 [SIMULATION] Investigating event: ${eventId}`);
  
  // Artificial delay to mimic AI thinking
  await new Promise(resolve => setTimeout(resolve, 2500));

  // Determine which mock answer to use
  let key = 'DEFAULT';
  if (eventId.includes('1001')) key = 'FENCE_ALERT';
  if (eventId.includes('1003')) key = 'BADGE_SWIPE_FAIL';
  if (eventId.includes('1002')) key = 'VEHICLE_DETECTED';

  const mock = MOCK_ANSWERS[key];

  return {
    investigation: mock.conclusion,
    steps: mock.steps.length,
    logs: mock.steps,
    confidence: mock.confidence
  };
};

module.exports = { investigateEvent };
