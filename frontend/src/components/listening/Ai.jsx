function Ai({ text }) {
  return (
    <div className="w-full flex justify-start my-4 px-4">
      <div 
        className="relative px-5 py-3 rounded-2xl max-w-[85%] sm:max-w-[70%] transition-all duration-300 shadow-xl"
        style={{
          background: "linear-gradient(145deg, #1E1E26, #16161C)",
          border: "1px solid #2A2A36",
        }}
      >
        {/* Subtle glow effect in the corner to indicate AI "intelligence" */}
        <div className="absolute -top-1 -left-1 w-2 h-2 bg-indigo-500 rounded-full blur-[2px] opacity-50" />
        
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 opacity-80">
            Vaani AI
          </span>
          <div className="text-[#F0F0F5] text-[15px] leading-relaxed whitespace-pre-wrap">
            {text}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Ai;