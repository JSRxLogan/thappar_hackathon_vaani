import express from "express";
import fs from "fs";

const router = express.Router();

const MEMORY_PATH = "D:\\Project\\voice_agent_thappar\\code\\main_fullstack\\backend\\memory\\previous.json";

router.delete("/", (req, res) => {
  try {
    fs.writeFileSync(MEMORY_PATH, JSON.stringify([], null, 2), "utf-8");
    res.status(200).json({ message: "Memory cleared successfully." });
  } catch (err) {
    console.error("Failed to clear memory:", err);
    res.status(500).json({ error: "Failed to clear memory." });
  }
});

export default router;