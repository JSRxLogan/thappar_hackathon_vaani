function User({ text }) {
  return (
    <div className="w-full flex justify-end my-3 px-4">
      <div 
        className="px-5 py-2.5 rounded-2xl rounded-tr-none max-w-[85%] sm:max-w-[70%] shadow-lg transition-all duration-200 hover:brightness-110 border border-white/10"
        style={{
          background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
          boxShadow: "0 4px 15px rgba(99, 102, 241, 0.2)"
        }}
      >
        <div className="flex flex-col items-end gap-0.5">
          {/* Optional: Tiny label for symmetry with the AI bubble */}
          <span className="text-[9px] font-bold uppercase tracking-widest text-white/50">
            You
          </span>
          <div className="text-white text-[15px] leading-relaxed break-words">
            {text}
          </div>
        </div>
      </div>
    </div>
  );
}

export default User;