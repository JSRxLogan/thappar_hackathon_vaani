import { useState, useRef } from "react";
import Chat from "./Chat";
import InputBox from "./InputBox";
import axios from "axios";

function Listening() {

  const API = import.meta.env.VITE_API_URL;

  const mediaRecorderRef = useRef(null);
  const audioBufferRef = useRef([]);
  const silenceTimerRef = useRef(null);
  const isFinalizedRef = useRef(false);
  const inputTextRef = useRef("");

  // 🔥 For real silence detection via volume analysis
  const analyserRef = useRef(null);
  const audioContextRef = useRef(null);
  const silenceCheckIntervalRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessingSpeech, setIsProcessingSpeech] = useState(false);

  // 🔥 Always use this to keep ref + state in sync
  const updateInputText = (val) => {
    const resolved = typeof val === "function" ? val(inputTextRef.current) : val;
    inputTextRef.current = resolved;
    setInputText(resolved);
  };

  function normalize(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .trim();
  }

  function mergeText(prev, curr) {
    if (!prev) return curr;

    const normPrev = normalize(prev);
    const normCurr = normalize(curr);

    const prevWords = normPrev.split(" ");
    const currWords = normCurr.split(" ");

    let overlap = 0;
    for (let i = 0; i < currWords.length; i++) {
      const slice = currWords.slice(0, i + 1).join(" ");
      if (normPrev.endsWith(slice)) {
        overlap = i + 1;
      }
    }

    const actualCurrWords = curr.split(" ");
    const merged = prev + " " + actualCurrWords.slice(overlap).join(" ");
    return merged.trim();
  }

  const sendChunk = async (blob) => {
    if (isFinalizedRef.current) return;

    audioBufferRef.current.push(blob);
    if (audioBufferRef.current.length > 2) {
      audioBufferRef.current.shift();
    }

    const combinedBlob = new Blob(audioBufferRef.current, { type: "audio/webm" });
    const formData = new FormData();
    formData.append("audio", combinedBlob);

    try {
      const res = await axios.post(`${API}/stt`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const text = res?.data?.text?.trim();

      // 🔥 Double-check after await — drop result if already finalized
      if (text && !isFinalizedRef.current) {
        updateInputText((prev) => mergeText(prev, text));
      }

    } catch (err) {
      console.error("Chunk failed:", err);
    }
  };

  // 🔥 Core send — accepts text directly, no stale state risk
  const sendMessageWithText = (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    updateInputText("");
    generateAIResponse(text);
  };

  const handleSilence = () => {
    if (isFinalizedRef.current) return;
    if (!inputTextRef.current.trim()) return;

    console.log("🛑 Real silence detected — auto sending");

    isFinalizedRef.current = true;

    stopListening();

    setTimeout(() => {
      sendMessageWithText(inputTextRef.current);
    }, 100);
  };

  // 🔥 Check actual microphone volume every 100ms
  // Only triggers silence timer when mic is actually quiet — not just chunk-based
  const startSilenceDetection = (stream) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.3;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const dataArray = new Uint8Array(analyser.fftSize);

    // Poll volume every 100ms
    silenceCheckIntervalRef.current = setInterval(() => {
      if (isFinalizedRef.current) return;

      analyser.getByteTimeDomainData(dataArray);

      // Calculate RMS volume (0 = silence, higher = sound)
      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128; // center around 0
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / dataArray.length);

      // 🔥 Tune SILENCE_THRESHOLD if needed:
      // too low → background noise triggers speech
      // too high → actual speech not detected
      const SILENCE_THRESHOLD = 0.01;

      if (rms < SILENCE_THRESHOLD) {
        // User is silent — start silence timer if not already running
        if (!silenceTimerRef.current) {
          silenceTimerRef.current = setTimeout(() => {
            handleSilence();
          }, 2000); // 2 seconds of real silence → auto send
        }
      } else {
        // User is speaking — cancel silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      }
    }, 100);
  };

  const stopSilenceDetection = () => {
    if (silenceCheckIntervalRef.current) {
      clearInterval(silenceCheckIntervalRef.current);
      silenceCheckIntervalRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  };

  const startListening = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    // Reset everything
    audioBufferRef.current = [];
    updateInputText("");
    isFinalizedRef.current = false;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0 && !isFinalizedRef.current) {
        sendChunk(event.data);
      }
    };

    mediaRecorder.start(800);
    mediaRecorderRef.current = mediaRecorder;

    // 🔥 Start volume-based silence detection (replaces chunk-based timer)
    startSilenceDetection(stream);

    setIsListening(true);
  };

  const stopListening = () => {
    if (!mediaRecorderRef.current) return;

    const stream = mediaRecorderRef.current.stream;
    mediaRecorderRef.current.stop();

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    // 🔥 Stop volume polling too
    stopSilenceDetection();

    setIsListening(false);
  };

  const clearTranscript = () => {
    updateInputText("");
    setIsListening(false);
  };

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
  };

  const sendMessage = () => sendMessageWithText(inputTextRef.current);

  const generateAIResponse = async (userMessage) => {
    console.log("FUNCTION CALLED");

    if (!userMessage || !userMessage.trim()) return;

    setIsTyping(true);

    // 🧠 Add user + empty AI message
    setMessages((prev) => [
      ...prev,
      // { role: "user", text: userMessage },
      { role: "ai", text: "" }
    ]);

    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userMessage })
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        fullText += chunk;

        // ⚡ live update UI
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            text: fullText
          };
          return updated;
        });
      }

      // 🔊 speak after full response
      if (fullText.trim()) {
        speak(fullText);
      } else {
        throw new Error("Empty response from AI");
      }

    } catch (error) {
      console.error("AI request failed:", error);

      const errorReply = "Sorry, something went wrong.";

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "ai",
          text: errorReply
        };
        return updated;
      });

      speak(errorReply);
    }

    setIsTyping(false);
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-100">
      <div className="flex-1 overflow-y-auto">
        <Chat
          messages={messages}
          isTyping={isTyping}
          isProcessingSpeech={isProcessingSpeech}
        />
      </div>

      <InputBox
        inputText={inputText}
        setInputText={updateInputText}
        sendMessage={sendMessage}
        startListening={startListening}
        stopListening={stopListening}
        clearTranscript={clearTranscript}
        isListening={isListening}
      />
    </div>
  );
}

export default Listening;