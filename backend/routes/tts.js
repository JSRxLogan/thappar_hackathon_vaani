import { spawn } from "child_process";
import express from "express";

const app = express();

app.get("/tts", (req, res) => {
  const text = req.query.text || "Hello bhai";

  const piper = spawn(
    "C:/Users/STARNET/Downloads/piper_windows_amd64/piper/piper.exe",
    [
      "--model",
      "C:/Users/STARNET/Downloads/piper_windows_amd64/en_US-lessac-medium.onnx",
      "--output_raw"
    ]
  );

  const ffmpeg = spawn("ffmpeg", [
    "-f", "s16le",
    "-ar", "22050",
    "-i", "pipe:0",
    "-f", "wav",
    "pipe:1"
  ]);

  res.setHeader("Content-Type", "audio/wav");

  // send text
  piper.stdin.write(text + "\n");
  piper.stdin.end();

  // pipe piper → ffmpeg → browser
  piper.stdout.pipe(ffmpeg.stdin);
  ffmpeg.stdout.pipe(res);

  // debugging (keep this for now)
  piper.stderr.on("data", (err) => {
    console.error("Piper:", err.toString());
  });

  ffmpeg.stderr.on("data", (err) => {
    console.error("FFmpeg:", err.toString());
  });

  piper.on("close", () => {
    console.log("Piper done");
  });
});

app.listen(3001, () => console.log("TTS server running"));