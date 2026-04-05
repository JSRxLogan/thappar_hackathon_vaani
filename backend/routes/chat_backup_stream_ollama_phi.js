import express from "express";
import axios from "axios";
import { updateMemory, getAnswer, readMemory } from "../utils/memory.js";

const router = express.Router();

router.post("/", async (req, res) => {
  let { message, userId } = req.body;

  // fallback user
  if (!userId) userId = "default";

  try {
    // 🔹 1. Store memory
    if (message && message.length > 5) {
      updateMemory(userId, message);
    }

    // 🔹 2. Check memory-based instant reply
    const memoryReply = getAnswer(userId, message);

    if (memoryReply) {
      return res.send(memoryReply); // ⚡ instant response (no AI call)
    }

    // 🔹 3. Read memory for context
    const memory = readMemory(userId);

    // 🔹 4. Call AI (streaming)
    const response = await axios({
      method: "post",
      url: "http://127.0.0.1:8080/v1/chat/completions",
      data: {
        messages: [
          {
            role: "system",
            content: `
You are a fast and concise voice assistant.

User memory:
${JSON.stringify(memory)}

Use this memory only if relevant.
Answer briefly.
`
          },
          {
            role: "user",
            content: message
          }
        ],

        // ⚡ SPEED OPTIMIZATION
        max_tokens: 150,
        temperature: 0.6,
        top_p: 0.9,
        stream: true
      },
      responseType: "stream"
    });

    // 🔹 5. Streaming headers
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

    // 🔹 6. Handle stream
    response.data.on("data", (chunk) => {
      const lines = chunk.toString().split("\n");

      for (const line of lines) {
        if (!line.trim()) continue;

        if (line.startsWith("data: ")) {
          const jsonStr = line.replace("data: ", "");

          if (jsonStr === "[DONE]") {
            res.end();
            return;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const token = parsed.choices?.[0]?.delta?.content;

            if (token) {
              res.write(token); // ⚡ real-time streaming
            }
          } catch (err) {
            // ignore partial chunks
          }
        }
      }
    });

    response.data.on("end", () => {
      res.end();
    });

    response.data.on("error", (err) => {
      console.error("Stream error:", err);
      res.end();
    });

  } catch (error) {
    console.error("AI request failed:", error.message);
    res.status(500).send("AI failed");
  }
});

export default router;