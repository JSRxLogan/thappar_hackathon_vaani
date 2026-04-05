function InputBox({
  inputText,
  setInputText,
  sendMessage,
  startListening,
  stopListening,
  clearTranscript,
  isListening
}) {

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && inputText.trim() !== "") {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 flex items-center gap-3 bg-slate-950/50 backdrop-blur-md border-t border-slate-800">

      {/* Microphone Button */}
      <button
        onClick={isListening ? stopListening : startListening}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-lg ${
          isListening
            ? "bg-red-500/20 text-red-400 border border-red-500/50 animate-pulse"
            : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
        }`}
      >
        <span>{isListening ? "🎙️" : "🎤"}</span>
        <span className="hidden sm:inline">{isListening ? "Listening" : "Speak"}</span>
      </button>

      {/* Text Input */}
      <input
        type="text"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Speak or type your message..."
        className="flex-1 bg-slate-900/80 border border-slate-700 text-slate-100 placeholder-slate-500 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-inner"
      />

      {/* Send Button */}
      <button
        onClick={sendMessage}
        disabled={!inputText.trim()}
        className={`px-5 py-2.5 rounded-xl font-semibold text-white transition-all duration-300 shadow-md ${
          inputText.trim()
            ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:scale-105 active:scale-95 shadow-indigo-500/20"
            : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
        }`}
      >
        Send
      </button>

      {/* Clear Button */}
      <button
        onClick={clearTranscript}
        className="p-2.5 bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl border border-slate-700 transition-colors"
        title="Clear Transcript"
      >
        <span className="sm:hidden">✕</span>
        <span className="hidden sm:inline px-2">Clear</span>
      </button>

    </div>
  );
}

export default InputBox;