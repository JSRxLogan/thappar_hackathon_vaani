import express from "express";
import axios from "axios";
import { updateMemory, getAnswer, readMemory } from "../utils/memory.js";

const router = express.Router();

// --- Configuration Constants ---
const PERSONALITIES = {
  default: "You are a fast, natural voice assistant. Respond like a human. Keep replies to 1–2 sentences.",
  mentor: "You are a sharp mentor. Explain things simply. Focus on insight. Max 2 sentences.",
  medic: "You are a practical doctor. Give clear, safe advice. Prioritize next steps. Max 2 sentences.",
  lawyer: "You are a precise legal advisor. Highlight key risks briefly. Sound formal. Max 2 sentences."
};

const TONES = {
  normal: "Maintain a balanced tone.",
  strict: "Be direct, no-nonsense, and to the point.",
  friendly: "Be warm, conversational, and supportive.",
  formal: "Use professional and formal language."
};

const VERBOSITY = {
  short: "Keep the response very short.",
  medium: "Keep the response concise but clear.",
  detailed: "Explain in detail with clarity."
};

/**
 * Core AI Logic: Builds the prompt and handles the external API stream
 */
async function* getAiStream({ message, userId, personality, tone, verbosity }) {
  const memory = readMemory(userId);
  
  const systemPrompt = `
    ${PERSONALITIES[personality] || PERSONALITIES.default}
    ${TONES[tone] || TONES.normal}
    ${VERBOSITY[verbosity] || VERBOSITY.medium}
    
    User memory context: ${JSON.stringify(memory)}
    Use memory only if relevant. Avoid unnecessary words.
  `.trim();

  const response = await axios({
    method: "post",
    url: "http://127.0.0.1:8080/v1/chat/completions",
    data: {
      model: "local-model", // Ensure your local provider has a model name set
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 150,
      temperature: 0.6,
      stream: true
    },
    responseType: "stream"
  });

  // Use a generator to yield tokens as they arrive
  for await (const chunk of response.data) {
    const lines = chunk.toString().split("\n");
    for (const line of lines) {
      if (!line.startsWith("data: ") || line.includes("[DONE]")) continue;
      
      try {
        const json = JSON.parse(line.replace("data: ", ""));
        const token = json.choices?.[0]?.delta?.content;
        if (token) yield token;
      } catch (e) {
        /* Ignore partial chunks */
      }
    }
  }
}

// --- The Express Route ---
router.post("/", async (req, res) => {
  let { message, userId = "default", personality, tone, verbosity } = req.body;

  if (!message) return res.status(400).send("Message is required");

  try {
    // 1. Process Memory
    if (message.length > 5) updateMemory(userId, message);

    // 2. Check for instant cache/memory reply
    const cachedReply = getAnswer(userId, message);
    if (cachedReply) return res.send(cachedReply);

    // 3. Set Headers for Streaming
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    // 4. Execute the AI Stream
    const stream = getAiStream({ message, userId, personality, tone, verbosity });

    for await (const token of stream) {
      res.write(token);
    }

    res.end();
  } catch (error) {
    console.error("AI Route Error:", error.message);
    if (!res.headersSent) {
      res.status(500).send("AI service unavailable");
    } else {
      res.end();
    }
  }
});

export default router;