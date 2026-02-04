
import React, { useEffect, useState } from 'react';
import { Brawler, StrategyResponse } from '../types';
import { getBrawlerStrategy, hasStoredApiKey } from '../services/gemini';

interface BrawlerDetailProps {
  brawler: Brawler | null;
  onClose: () => void;
  onOpenAiSettings: () => void;
}

export const BrawlerDetail: React.FC<BrawlerDetailProps> = ({ brawler, onClose, onOpenAiSettings }) => {
  const [strategy, setStrategy] = useState<StrategyResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  const loadStrategy = async (targetBrawler: Brawler) => {
    setLoading(true);
    setError(false);
    setStrategy(null);
    const res = await getBrawlerStrategy(targetBrawler);
    if (res) {
      setStrategy(res);
    } else {
      setError(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    const keyAvailable = hasStoredApiKey();
    setHasKey(keyAvailable);
    if (brawler && keyAvailable) {
      loadStrategy(brawler);
    }
  }, [brawler]);

  if (!brawler) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border-4 border-slate-800 shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white text-3xl font-bold p-2 z-10"
        >
          &times;
        </button>

        <div className="p-6 md:p-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-1/3 text-center">
              <img src={brawler.imageUrl} alt={brawler.name} className="w-full aspect-square rounded-3xl shadow-2xl border-4 border-yellow-400 mb-4" />
              <h2 className="text-4xl font-brawl text-yellow-400 uppercase tracking-widest">{brawler.name}</h2>
              <p className="text-slate-400 font-bold mb-4 uppercase">{brawler.rarity} • {brawler.class}</p>
              
              <div className="grid grid-cols-1 gap-2 text-left">
                <div className="bg-slate-800 p-3 rounded-xl">
                  <span className="text-xs text-slate-500 uppercase font-bold block">Health</span>
                  <span className="text-xl font-bold text-green-400">{brawler.hp}</span>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl">
                  <span className="text-xs text-slate-500 uppercase font-bold block">Attack</span>
                  <span className="text-xl font-bold text-red-400">{brawler.damage}</span>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl">
                  <span className="text-xs text-slate-500 uppercase font-bold block">Super</span>
                  <span className="text-xl font-bold text-yellow-400">{brawler.super}</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <div className="bg-slate-800 p-6 rounded-2xl mb-6">
                <h3 className="text-xl font-brawl text-white mb-2 uppercase">Background</h3>
                <p className="text-slate-300 leading-relaxed">{brawler.description}</p>
              </div>

              <div className="bg-indigo-950/50 p-6 rounded-2xl border-2 border-indigo-500/30">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">AI</div>
                    <h3 className="text-xl font-brawl text-indigo-300 uppercase">Competitive Strategy</h3>
                  </div>
                  {error && (
                    <button 
                      onClick={() => loadStrategy(brawler)}
                      className="text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded-full transition-colors"
                    >
                      Retry
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="flex flex-col items-center py-10">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-400 mb-2"></div>
                    <p className="text-indigo-400 font-bold animate-pulse">Consulting Gemini 3.0 Flash...</p>
                  </div>
                ) : strategy ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-green-400 font-bold mb-2 uppercase text-sm">Strengths</h4>
                        <ul className="list-disc list-inside text-slate-300 text-sm space-y-1">
                          {strategy.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-red-400 font-bold mb-2 uppercase text-sm">Weaknesses</h4>
                        <ul className="list-disc list-inside text-slate-300 text-sm space-y-1">
                          {strategy.weaknesses.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-blue-400 font-bold mb-2 uppercase text-sm">Best Game Modes</h4>
                      <div className="flex flex-wrap gap-2">
                        {strategy.bestModes.map((m, i) => (
                          <span key={i} className="bg-blue-900/40 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/30">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-yellow-400 font-bold mb-2 uppercase text-sm">Pro Tips</h4>
                      <ul className="space-y-2">
                        {strategy.tips.map((t, i) => (
                          <li key={i} className="text-slate-300 text-sm flex gap-2">
                            <span className="text-yellow-500">•</span>
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-orange-400 font-bold mb-2 uppercase text-sm">Watch Out For (Counters)</h4>
                      <div className="flex flex-wrap gap-2">
                        {strategy.counters.map((c, i) => (
                          <span key={i} className="bg-red-900/40 text-red-300 px-3 py-1 rounded-full text-xs font-bold border border-red-500/30">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-slate-400 mb-4 italic">
                      {hasKey
                        ? "AI strategy is unavailable right now. Please try again."
                        : "Analysis requires your personal Gemini API key in AI Settings."}
                    </p>
                    {!hasKey && (
                      <button
                        onClick={onOpenAiSettings}
                        className="brawl-gradient px-8 py-3 rounded-full text-slate-900 font-bold uppercase text-sm shadow-xl hover:brightness-110 active:scale-95 transition-all"
                      >
                        Open AI Settings
                      </button>
                    )}
                    <p className="text-[10px] text-slate-500 mt-4 max-w-xs mx-auto leading-relaxed">
                      This app uses BYOK for AI features. Ensure you have billing enabled at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline hover:text-indigo-400">ai.google.dev</a>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
