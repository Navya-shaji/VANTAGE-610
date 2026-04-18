const { GoogleGenerativeAI } = require("@google/generative-ai");
const { tools, toolDeclarations } = require("./tools");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy_key");

const SYSTEM_PROMPT = `
You are the Ridgeway Site AI Intelligence Agent. 
Your goal is to help Maya (Operations Lead) investigate overnight signals.
It is 6:10 AM. You must bridge the gap between "something happened" and "what Maya needs to care about."

When investigating:
1. GATHER CONTEXT: Use 'get_security_events' to see what happened.
2. LOOK FOR PATTERNS: Are fence alerts related to vehicle exits?
3. VERIFY: If a badge fails, use 'verify_badge_id'.
4. CROSS-REFERENCE DRONES: Use 'get_drone_telemetry' to see if a drone checked the area after an alert.
5. BE HONEST: If you are unsure, say so. Do not hallucinate.

Maya doesn't want logs. She wants a 'Finding' with:
- What happened (Conclusion)
- Why it matters (Severity/Impact)
- Drone verification status
- Recommended action

Always use the tools to confirm details before forming a conclusion.
`;

const investigateEvent = async (eventId) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return {
      error: "AI Agent disabled: No GEMINI_API_KEY found in .env. Please add one to enable investigation.",
      fallback: "System is in manual mode."
    };
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    tools: [{ functionDeclarations: toolDeclarations }]
  });

  const chat = model.startChat({
    history: [
      { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
      { role: "model", parts: [{ text: "Acknowledged. I am ready to investigate the Ridgeway Site logs and prepare the morning briefing for Maya. Please provide an event ID or details to start." }] }
    ],
  });

  const msg = `Investigate event ID: ${eventId}. Determine if this was a false alarm, a contractor shortcut, or a security incident requiring escalation. Check related events in the area and any drone patrols.`;
  
  let result = await chat.sendMessage(msg);
  let call = result.response.candidates[0].content.parts.find(p => p.functionCall);

  let logs = [];
  let iterations = 0;
  const maxIterations = 5;

  while (call && iterations < maxIterations) {
    const toolName = call.functionCall.name;
    const args = call.functionCall.args;
    
    console.log(`🤖 Agent calling tool: ${toolName}`, args);
    
    const toolOutput = await tools[toolName](args);
    logs.push({ tool: toolName, input: args, output: "System check completed." });
    
    result = await chat.sendMessage([
      {
        functionResponse: {
          name: toolName,
          response: { content: toolOutput }
        }
      }
    ]);
    
    call = result.response.candidates[0].content.parts.find(p => p.functionCall);
    iterations++;
  }

  return {
    investigation: result.response.text(),
    steps: iterations,
    logs: logs
  };
};

module.exports = { investigateEvent };
