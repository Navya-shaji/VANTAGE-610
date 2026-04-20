const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  try {
    console.log("🔍 Fetching available models for your API Key...");
    // We use a dummy model call to see if we can reach the API
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent("test");
    console.log("✅ API Key is working!");
    
    // Note: The SDK doesn't have a direct 'listModels' in the client yet in some versions,
    // but we can try to see if gemini-pro works as a fallback.
  } catch (err) {
    console.error("❌ Error info:", err.message);
    if (err.message.includes("404")) {
        console.log("👉 Suggestion: Your API Key might be for Google Cloud (Vertex) instead of AI Studio.");
    }
  }
}

listModels();
