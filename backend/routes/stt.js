import express from "express";
import multer from "multer";
import axios from "axios";
import fs from "fs";
import FormData from "form-data";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/", upload.single("audio"), async (req, res) => {

  if (!req.file) {
    return res.status(400).json({ error: "No audio file received" });
  }

  const startTime = Date.now();

  try {
    const formData = new FormData();
    formData.append("audio", fs.createReadStream(req.file.path));

    const response = await axios.post(
      "http://localhost:5000/transcribe",
      formData,
      { headers: formData.getHeaders() }
    );

    const duration = Date.now() - startTime;

    console.log(`⚡ STT done in ${duration} ms → ${response.data.text}`);

    res.json(response.data);

  } catch (err) {
    console.error("STT error:", err);
    res.status(500).json({ text: "" });
  }
});

export default router;