from flask import Flask, request, jsonify
from faster_whisper import WhisperModel
import subprocess
import os

app = Flask(__name__)

# 🔥 Load model ONCE
print("🚀 Loading Whisper model...")
model = WhisperModel("base.en", compute_type="int8")
print("✅ Model loaded!")

# FFmpeg path (your path)
os.environ["PATH"] += os.pathsep + r"C:\Users\STARNET\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0.1-full_build\bin"

@app.route("/transcribe", methods=["POST"])
def transcribe():

    file = request.files["audio"]

    input_path = "temp_input.webm"
    output_path = "temp_output.wav"

    # save file
    file.save(input_path)

    # convert to wav
    subprocess.run([
        "ffmpeg",
        "-y",
        "-i", input_path,
        "-ar", "16000",
        "-ac", "1",
        output_path
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # transcribe
    segments, _ = model.transcribe(
        output_path,
        beam_size=1,
        best_of=1,
        temperature=0
    )

    text = " ".join([segment.text for segment in segments])

    return jsonify({ "text": text.strip() })


if __name__ == "__main__":
    app.run(port=5000)