import { spawn } from "child_process";

const piper = spawn(
  "C:/Users/STARNET/Downloads/piper_windows_amd64/piper/piper.exe",
  [
    "--model",
    "C:/Users/STARNET/Downloads/piper_windows_amd64/en_US-lessac-medium.onnx",
    "--output_raw"
  ]
);

piper.stdin.write("Hello bhai\n");
piper.stdin.end();

piper.stdout.on("data", (chunk) => {
  console.log("CHUNK RECEIVED:", chunk.length);
});

piper.stderr.on("data", (err) => {
  console.error("ERROR:", err.toString());
});

piper.on("close", (code) => {
  console.log("EXIT CODE:", code);
});