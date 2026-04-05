import { useState } from "react";
import axios from "axios";

export default function Sidebar({
  personality,
  setPersonality,
  isLocalActive,
  setIsLocalActive,
  deleteButton,
  setDeleteButton,
  messages,
  saveMessages,
  setSaveMessages,
  setMessages 
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const API = import.meta.env.VITE_API_URL;

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await axios.post(`${API}/save/`, { messages });
      setSaveMessages(true);
    } catch (err) {
      console.error("Failed to save messages:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res=await axios.delete(`${API}/delete/`);
      if(res.status === 200){
        setMessages([]);
      }
      setDeleteButton(prev => !prev);
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  const PersonalityBtn = ({ name, color }) => {
    const isActive = personality === name;
    return (
      <button
        onClick={() => setPersonality(name)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
            ? "bg-[#ffffff10] ring-1 ring-white/10"
            : "hover:bg-[#ffffff05] opacity-60 hover:opacity-100"
          }`}
      >
        <div
          className="w-2 h-2 rounded-full transition-all duration-300"
          style={{
            backgroundColor: color,
            boxShadow: isActive ? `0 0 12px ${color}` : "none"
          }}
        />
        <span className={`text-[14px] font-medium transition-colors ${isActive ? "text-white" : "text-[#8B8BA0]"}`}>
          {name}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* 1. The Hamburger Trigger (Visible when Sidebar is Closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2.5 bg-[#1A1A22] border border-[#2A2A36] rounded-xl text-[#5C5C72] hover:text-white transition-all shadow-xl animate-in fade-in zoom-in duration-300"
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </button>
      )}

      {/* 2. Sidebar Container */}
      <div
        className={`shrink-0 flex flex-col h-full border-r border-[#1E1E24] transition-all duration-300 ease-in-out overflow-hidden bg-[#0F0F14] ${isOpen ? "w-[260px] opacity-100" : "w-0 opacity-0 pointer-events-none"
          }`}
      >
        {/* Header with Close Button */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#5C5C72]">VAANI Panel</span>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 hover:bg-[#ffffff08] rounded-lg text-[#5C5C72] transition-colors"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 px-3 space-y-6">
          {/* Section: Personalities */}
          <div>
            <p className="px-4 mb-2 text-[10px] font-bold text-[#5C5C72] uppercase tracking-[0.2em]">Personalities</p>
            <div className="flex flex-col gap-1">
              <PersonalityBtn name="Default" color="#8B8BA0" />
              <PersonalityBtn name="Mentor" color="#6366F1" />
              <PersonalityBtn name="Medic" color="#10B981" />
              <PersonalityBtn name="Lawyer" color="#F59E0B" />
            </div>
          </div>

          <div className="h-px bg-[#1E1E24] mx-2" />

          {/* Section: Storage */}
          <div className="flex flex-col gap-1">
            <p className="px-4 mb-2 text-[10px] font-bold text-[#5C5C72] uppercase tracking-[0.2em]">Storage</p>

            {/* Local Toggle Button */}
            <button
              onClick={() => setIsLocalActive(!isLocalActive)}
              className={`group w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 border ${isLocalActive
                  ? "bg-indigo-600/10 border-indigo-500/50 text-indigo-400 shadow-[0_0_20px_-5px_rgba(99,102,241,0.4)]"
                  : "bg-[#1a1a1e] border-white/5 text-gray-400 hover:border-white/20 hover:bg-white/[0.03] hover:text-white"
                }`}
            >
              <div className="flex items-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-300 ${isLocalActive ? "scale-110" : "group-hover:scale-110"}`}
                >
                  <line x1="22" y1="12" x2="2" y2="12"></line>
                  <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>
                  <line x1="6" y1="16" x2="6.01" y2="16"></line>
                  <line x1="10" y1="16" x2="10.01" y2="16"></line>
                </svg>
                <span className="text-[14px] font-semibold tracking-wide">Local</span>
              </div>
              <div className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${isLocalActive ? "bg-indigo-400 shadow-[0_0_8px_#818cf8]" : "bg-white/10"
                }`} />
            </button>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`group w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 border ${
                saveMessages
                  ? "bg-emerald-600/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)]"
                  : "bg-[#1a1a1e] border-white/5 text-gray-400 hover:border-white/20 hover:bg-white/[0.03] hover:text-white"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-3">
                {isSaving ? (
                  <svg
                    className="animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-transform duration-300 ${saveMessages ? "scale-110" : "group-hover:scale-110"}`}
                  >
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                )}
                <span className="text-[14px] font-semibold tracking-wide">
                  {isSaving ? "Saving..." : "Save Chat"}
                </span>
              </div>
              <div className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                saveMessages ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-white/10"
              }`} />
            </button>
          </div>
        </div>

        {/* Bottom Section: Danger Zone */}
        <div className="p-3 border-t border-[#1E1E24]">
          <button
            onClick={handleDelete}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all group"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="group-hover:rotate-12 transition-transform">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" strokeLinecap="round" />
            </svg>
            <span className="text-[14px] font-medium">Delete Chat</span>
          </button>
        </div>
      </div>
    </>
  );
}