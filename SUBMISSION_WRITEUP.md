# Skylark Drones | 6:10 Assistant Submission
**Candidate: [Your Name]**

## 🚀 Product Vision
The **6:10 Assistant** is built on the principle of "AI as a working layer." Instead of a chatbot that sits on the side, the AI is a deep investigator that Maya (Operations Lead) "hires" to do the boring work of stitching together logs, telemetry, and badge records.

## 🧠 Agent Architecture & Tool Design
The system uses a **Multi-Turn Tool-Calling Agent** powered by Gemini 1.5 Flash. 

### Why Tool-Calling (MCP-style)?
I designed the agent to be "active" rather than "reactive." When Maya requests an investigation, the agent:
1. **Forms a Plan**: It identifies which systems (Tools) it needs to consult.
2. **Executes Tools**: It uses simulated MCP tools (`verify_badge_id`, `get_drone_telemetry`, `get_security_events`) to gather ground truth.
3. **Drafts Understanding**: It forms a conclusion but explicitly surfaces its **Certainty Score** to Maya.

### Handling Uncertainty
The AI is programmed to be honest. If a drone patrol happened 3 hours *after* a fence alert, the AI will note the time gap and suggest a **Reactive Drone Sweep** rather than guessing that the wind caused the alert.

## 🛠️ Technical Stack
- **Frontend**: React 19 + Vite (Downgraded to V5 for max compatibility).
- **Backend**: Node.js + Express + MongoDB.
- **Spatial Map**: Leaflet.js with custom tactical dark-mode skins.
- **Aesthetics**: Framer Motion for high-tech micro-animations (investigation progress bars, pulse effects).

## ⚖️ Trade-offs & Decisions
1. **Mocked MCP vs. Real Servers**: I implemented an MCP-style interface within the backend service rather than a standalone MCP server to ensure the application is easily "portable" and runs out of the box for the review team.
2. **Flash vs. Pro**: I chose Gemini 1.5 Flash for its speed. In a 6:10 AM high-pressure scenario, latency is the enemy. Flash handles tool calls in <2 seconds.
3. **No 3D/Physics**: The brief explicitly stated 3D mapping and physics-heavy flight was out of scope. I focused heavily on **Spatial Context** (putting data on a 2D map) because that's what drives operational decisions.

## 🤖 AI-Powered Development
This project was built using **Antigravity** (Advanced AI Coding Assistant).
- **Efficiency**: AI was used to scaffold the complex MERN infrastructure and generate high-fidelity tactical CSS.
- **Reasoning**: I used the AI to help design the "Human-in-the-loop" states — ensuring Maya always has the "Undo" or "Override" path, keeping her in control of the 8:00 AM briefing.

## 📦 Run Instructions
1. Add `GEMINI_API_KEY` to `backend/.env`.
2. Run `npm run seed` in the backend.
3. Start both servers with `npm start` (backend) and `npm run dev` (frontend).
