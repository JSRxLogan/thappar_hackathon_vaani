import express from "express";
import fs from "fs";

const router = express.Router();


const MEMORY_PATH = "D:\\Project\\voice_agent_thappar\\code\\main_fullstack\\backend\\memory\\previous.json";

// POST /save — write messages array to previous.json
router.post("/", (req, res) => {
  const { messages } = req.body;

  console.log("Saving messages:", messages);

  if (!Array.isArray(messages)) {
    return res.status(400).json({ error: "messages must be an array" });
  }

  try {
    fs.writeFileSync(MEMORY_PATH, JSON.stringify(messages, null, 2), "utf-8");
    return res.status(200).json({ success: true, saved: messages.length });
  } catch (err) {
    console.error("Failed to write memory:", err);
    return res.status(500).json({ error: "Failed to save messages" });
  }
});

// GET /previous — read messages array from previous.json
router.get("/previous", (req, res) => {
  try {
    if (!fs.existsSync(MEMORY_PATH)) {
      return res.status(200).json([]);
    }

    const raw = fs.readFileSync(MEMORY_PATH, "utf-8");
    const messages = JSON.parse(raw);
    return res.status(200).json(messages);
  } catch (err) {
    console.error("Failed to read memory:", err);
    return res.status(500).json({ error: "Failed to load messages" });
  }
});

export default router;