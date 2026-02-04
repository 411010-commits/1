import React, { useMemo, useState } from "react";
import { clearStoredApiKey, getStoredApiKey, setStoredApiKey } from "../services/gemini";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({ isOpen, onClose }) => {
  const existingKey = useMemo(() => getStoredApiKey(), [isOpen]);
  const [apiKey, setApiKey] = useState(existingKey ?? "");
  const [status, setStatus] = useState<string>("");

  if (!isOpen) return null;

  const handleSave = () => {
    setStoredApiKey(apiKey);
    setStatus(apiKey.trim() ? "Saved. AI features are now enabled." : "Key cleared.");
  };

  const handleClear = () => {
    clearStoredApiKey();
    setApiKey("");
    setStatus("Key cleared. AI features are disabled.");
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-xl rounded-3xl border-4 border-slate-800 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white text-3xl font-bold p-2"
        >
          &times;
        </button>

        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold">AI</div>
            <h3 className="text-2xl font-brawl text-indigo-300 uppercase">AI Settings</h3>
          </div>

          <p className="text-slate-300 text-sm mb-4">
            Paste your own Gemini API key to enable optional AI features. The key is stored locally in your browser.
          </p>

          <label className="block text-xs uppercase tracking-widest text-slate-400 font-bold mb-2">
            Gemini API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-indigo-400"
          />

          <div className="flex flex-wrap gap-3 mt-4">
            <button
              onClick={handleSave}
              className="brawl-gradient px-6 py-2 rounded-full text-slate-900 font-bold uppercase text-xs shadow-xl"
            >
              Save Key
            </button>
            <button
              onClick={handleClear}
              className="px-6 py-2 rounded-full text-slate-300 font-bold uppercase text-xs border border-slate-700 hover:border-slate-500"
            >
              Clear Key
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-full text-slate-400 font-bold uppercase text-xs border border-slate-800"
            >
              Close
            </button>
          </div>

          {status && (
            <p className="mt-4 text-xs text-slate-400 italic">{status}</p>
          )}

          <p className="mt-4 text-[10px] text-slate-500 leading-relaxed">
            This project uses BYOK only. Your key never leaves this browser storage and is not sent to any server except
            Gemini’s API when you request AI analysis.
          </p>
        </div>
      </div>
    </div>
  );
};
