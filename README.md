# VANTAGE 6:10 | Overnight Intelligence Platform

![CI Status](https://github.com/Navya-shaji/VANTAGE-610/actions/workflows/main.yml/badge.svg)

The **Vantage 6:10** platform is an AI-first decision-support system designed to help operations leads (like Maya) move from raw overnight signals to trusted morning briefings under time pressure.

## 🏗️ Technical Architecture

### 1. AI Investigation Agent (The Heart)
Instead of a simple chatbot, the system uses a **Tool-Calling Agent (Gemini 1.5 Flash)**. 
- **MCP-Style Interface**: The agent has access to specific "Tools" implemented in the backend:
    - `get_security_events`: Cross-reference related alerts.
    - `get_drone_telemetry`: Access thermal/visual anomaly records from drone patrols.
    - `verify_badge_id`: Check identity records against swipe failures.
- **Investigation Logic**: The agent uses a multi-turn loop. It identifies an alert, decides to check if a drone "saw" anything at that time, verifies the identity of any persons involved, and then presents a "Draft Understanding."

### 2. Spatial Workflow
- **Leaflet Integration**: High-contrast industrial map tiles showing event locations and drone patrol "breadcrumbs."
- **Visual Evidence**: The map highlights areas verified by drone patrols in green, while unverified alert zones remain highlighted for manual follow-up.

### 3. Human-in-the-Loop
- **Review Layer**: Maya can override the AI's assessment, add her own notes, or escalate a finding directly to the morning briefing.
- **Briefing Generator**: A premium, clean typography view designed for the Site Head (Nisha) to digest at 8:00 AM.

## 🚀 Getting Started

### Backend Setup
1. `cd backend`
2. `npm install`
3. Edit `.env` and add your `GEMINI_API_KEY`
4. `npm run seed` (to generate the "messy night" scenario)
5. `npm start`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## 🧠 Design Philosophy: "Judgment under Uncertainty"
The UI is built with a **"Dark Mode / High Contrast"** theme using Tailwind CSS and Framer Motion to feel like mission-critical software. We prioritize **Honest Uncertainty**—if the AI couldn't find drone telemetry to verify an alert, it says so, rather than guessing.
