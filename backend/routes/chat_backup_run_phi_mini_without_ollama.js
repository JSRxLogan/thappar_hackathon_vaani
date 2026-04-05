import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await axios({
      method: "post",
      url: "http://127.0.0.1:8080/v1/chat/completions",
      data: {
        messages: [
          {
            role: "system",
            content: "You are a fast and concise voice assistant. Answer briefly."
          },
          {
            role: "user",
            content: message
          }
        ],

        // 🔥 SPEED OPTIMIZATION
        max_tokens: 80,        // BIGGEST speed boost
        temperature: 0.6,      // less randomness = faster convergence
        top_p: 0.9,
        stream: true
      },
      responseType: "stream"
    });

    // streaming headers
    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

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
              res.write(token); // 🔥 instant streaming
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