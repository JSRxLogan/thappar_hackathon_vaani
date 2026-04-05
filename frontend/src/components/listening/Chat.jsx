import { useEffect, useRef } from "react";
import User from "./User";
import Ai from "./Ai";

function Chat({ messages, isTyping, personality, isProcessingSpeech }) {
  const chatEndRef = useRef(null);

  // Configuration for the colors
  const config = {
    Mentor: "#6366F1",
    Medic: "#10B981",
    Lawyer: "#F59E0B",
  };

  const themeColor = config[personality] || "#8B8BA0";

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isProcessingSpeech]);

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      
      {/* 🚩 STATIC PERSONALITY FLAG (Centered at top) */}
      {personality && (
        <div className="absolute top-4 left-0 right-0 z-10 flex justify-center pointer-events-none">
          <div 
            className="flex items-center gap-2 px-3 py-1 rounded-full border bg-[#0f0f12]/80 backdrop-blur-md transition-all duration-500 animate-in slide-in-from-top-2"
            style={{ 
              borderColor: `${themeColor}40`, 
              boxShadow: `0 4px 12px rgba(0,0,0,0.5), 0 0 10px ${themeColor}10` 
            }}
          >
            <div 
              className="w-1.5 h-1.5 rounded-full shadow-lg" 
              style={{ 
                backgroundColor: themeColor,
                boxShadow: `0 0 8px ${themeColor}` 
              }}
            />
            <span className="text-[11px] font-bold tracking-widest uppercase text-gray-300">
              Mode: <span style={{ color: themeColor }}>{personality}</span>
            </span>
          </div>
        </div>
      )}

      {/* CHAT AREA */}
      <div className="w-full h-full overflow-y-auto p-4 flex flex-col gap-2 scrollbar-hide pt-16">
        {messages.map((msg, index) => {
          if (msg.role === "user") {
            return <User key={index} text={msg.text} />;
          }
          if (msg.role === "ai") {
            return <Ai key={index} text={msg.text} />;
          }
          return null;
        })}

        {/* Speech Processing Indicator */}
        {isProcessingSpeech && (
          <div className="flex items-center gap-2 px-6 py-2 text-[#5C5C72] text-[13px] italic animate-pulse">
            <span className="text-indigo-400">🎤</span> VAANI is listening...
          </div>
        )}

        {/* AI Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-3 px-6 py-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
            </div>
            <span className="text-[#5C5C72] text-[13px] italic">VAANI is thinking...</span>
          </div>
        )}

        <div ref={chatEndRef} className="h-4"></div>
      </div>
    </div>
  );
}

export default Chat;