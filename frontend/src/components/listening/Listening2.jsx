import { useState, useRef, useEffect } from "react";
import Chat from "./Chat";
import InputBox from "./InputBox";
import Sidebar from "./Sidebar";

function Listening() {
  const recognitionRef = useRef(null);
  const isFinalizedRef = useRef(false);
  const inputTextRef = useRef("");
  const silenceTimerRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const [personality, setPersonality] = useState("Default");
  const [isLocalActive, setIsLocalActive] = useState(false);
  const [deleteButton, setDeleteButton] = useState(false);

  const [saveMessages, setSaveMessages] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadPreviousChats = async () => {
      try {
        const API = import.meta.env.VITE_API_URL;

        const res = await fetch(`${API}/save/previous`);
        const data = await res.json();

        if (isMounted && Array.isArray(data)) {
          setMessages(data);
        }
      } catch (err) {
        console.error("Failed to load previous chats:", err);
      }
    };

    loadPreviousChats();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateInputText = (val) => {
    const resolved = typeof val === "function" ? val(inputTextRef.current) : val;
    inputTextRef.current = resolved;
    setInputText(resolved);
  };

  const sendMessageWithText = (text) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    updateInputText("");
    generateAIResponse(text);
  };

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      if (!isFinalizedRef.current && inputTextRef.current.trim()) {
        console.log("🛑 Silence detected — auto sending");
        isFinalizedRef.current = true;
        stopListening();
        sendMessageWithText(inputTextRef.current);
      }
    }, 2000); // 2s of silence = auto send
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser doesn't support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    // Reset state
    updateInputText("");
    isFinalizedRef.current = false;
    recognitionRef.current = recognition;

    let finalTranscript = "";

    recognition.onresult = (event) => {
      if (isFinalizedRef.current) return;

      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript + " ";
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      updateInputText((finalTranscript + interimTranscript).trim());
      resetSilenceTimer(); // reset silence countdown on every new word
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error:", e.error);
      stopListening();
    };

    recognition.onend = () => {
      // Restart if not finalized (browser auto-stops continuous mode sometimes)
      if (!isFinalizedRef.current) {
        try { recognition.start(); } catch (_) { }
      }
    };

    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.onend = null; // prevent auto-restart
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const clearTranscript = () => {
    updateInputText("");
    stopListening();
  };

  // Queues a chunk onto the speech synthesis (does NOT cancel previous) 
  const speakChunk = (text) => {
  const audio = new Audio(
    `http://localhost:3001/tts?text=${encodeURIComponent(text)}`
  );

  audio.play();
};

  const speak = (text) => { window.speechSynthesis.cancel(); const speech = new SpeechSynthesisUtterance(text); speech.lang = "en-US"; speech.rate = 1; speech.pitch = 1; window.speechSynthesis.speak(speech); };

  const sendMessage = () => sendMessageWithText(inputTextRef.current);

 const generateAIResponse = async (userMessage, options = {}) => {
  if (!userMessage?.trim()) return;

  const {
    personality = "default",
    tone = "normal",
    verbosity = "medium"
  } = options;

  const API = import.meta.env.VITE_API_URL;

  // 1. Prepare UI State
  setIsTyping(true);
  
  // Use a local variable to track text so we don't rely solely on async state updates
  let accumulatedText = "";
  let spokenIndex = 0;

  // Add the initial AI placeholder
  setMessages((prev) => [...prev, { role: "ai", text: "" }]);

  try {
    const res = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage, personality, tone, verbosity })
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    if (!res.body) throw new Error("No response body");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      // 2. Decode and Append
      const chunk = decoder.decode(value, { stream: true });
      accumulatedText += chunk;

      // 3. Optimized UI Update
      // We target only the last message specifically
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === "ai") {
          return [...prev.slice(0, -1), { ...last, text: accumulatedText }];
        }
        return prev;
      });

      // 4. Sentence-level TTS Logic
      // Look for sentence boundaries (. ! ?) followed by whitespace
      const remainingToSpeak = accumulatedText.slice(spokenIndex);
      const sentenceMatch = remainingToSpeak.match(/^(.*?[.?!])\s+/s);

      if (sentenceMatch) {
        const sentence = sentenceMatch[1].trim();
        spokenIndex += sentenceMatch[0].length; // Move pointer past the whitespace
        speakChunk(sentence);
      }
    }

    // 5. Final Flush
    // Catch anything left over that didn't end in a punctuation mark
    const finalSnippet = accumulatedText.slice(spokenIndex).trim();
    if (finalSnippet) {
      speakChunk(finalSnippet);
    }

    if (!accumulatedText.trim()) throw new Error("Empty response");

  } catch (error) {
    console.error("AI Stream Error:", error);
    
    // Cleanup Audio
    if (window.speechSynthesis) window.speechSynthesis.cancel(); 
    // ^ Replace with your specific audio library cleanup (e.g., audioQueue.length = 0)

    const errorReply = "I'm sorry, I'm having trouble connecting right now.";
    
    setMessages((prev) => {
      const updated = [...prev];
      if (updated[updated.length - 1]?.role === "ai") {
        updated[updated.length - 1].text = errorReply;
      }
      return updated;
    });
    
    speakChunk(errorReply);
  } finally {
    setIsTyping(false);
  }
};

  return (
    <div className="flex h-screen w-full bg-[#0F0F14] overflow-hidden">
      {/* Sidebar on the left */}
      <Sidebar
        personality={personality}
        setPersonality={setPersonality}
        isLocalActive={isLocalActive}
        setIsLocalActive={setIsLocalActive}
        deleteButton={deleteButton}
        setDeleteButton={setDeleteButton}
        messages={messages}
        setMessages={setMessages}
        saveMessages={saveMessages}
        setSaveMessages={setSaveMessages}
  
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto">
          <Chat
            messages={messages}
            isTyping={isTyping}

            personality={personality}
          // isProcessingSpeech={isProcessingSpeech} 
          />
        </div>

        {/* InputBox Area with consistent dark background and spacing */}
        <div className="w-full bg-[#0F0F14] flex flex-col items-center px-4 pb-6 pt-2">
          <div className="w-full max-w-170">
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
        </div>

      </div>
    </div>
  );
}

export default Listening;