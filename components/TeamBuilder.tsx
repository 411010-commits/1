
import React, { useState } from 'react';
import { Brawler } from '../types';
import { BRAWLERS } from '../data/brawlers';
import { analyzeTeamComp, ensureApiKey } from '../services/gemini';

interface TeamBuilderProps {
  onOpenAiSettings: () => void;
}

export const TeamBuilder: React.FC<TeamBuilderProps> = ({ onOpenAiSettings }) => {
  const [selectedTeam, setSelectedTeam] = useState<Brawler[]>([]);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const toggleBrawler = (brawler: Brawler) => {
    if (selectedTeam.find(b => b.id === brawler.id)) {
      setSelectedTeam(selectedTeam.filter(b => b.id !== brawler.id));
    } else if (selectedTeam.length < 3) {
      setSelectedTeam([...selectedTeam, brawler]);
    }
  };

  const handleAnalyze = async () => {
    if (selectedTeam.length !== 3) return;
    setLoading(true);
    
    // Explicitly check for key before analysis
    const isReady = await ensureApiKey();
    if (isReady) {
      const result = await analyzeTeamComp(selectedTeam.map(b => b.name));
      setAnalysis(result);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-brawl text-white mb-2 uppercase">3v3 Team Builder</h2>
          <p className="text-slate-400 font-bold text-sm uppercase">Optimized for Gemini 3.0 Flash Analysis</p>
        </div>
        <button 
          onClick={onOpenAiSettings}
          className="text-xs font-bold border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 px-4 py-2 rounded-full transition-all"
        >
          AI Settings
        </button>
      </div>
      
      <div className="bg-slate-800 p-8 rounded-3xl mb-8 border-4 border-slate-700 shadow-xl">
        <div className="flex justify-center gap-6 mb-8 flex-wrap">
          {[0, 1, 2].map(i => {
            const b = selectedTeam[i];
            return (
              <div key={i} className="w-32 md:w-40 h-48 md:h-56 bg-slate-900 rounded-2xl border-4 border-dashed border-slate-700 flex flex-col items-center justify-center relative group">
                {b ? (
                  <>
                    <img src={b.imageUrl} alt={b.name} className="w-full h-full object-cover rounded-xl" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-center rounded-b-xl">
                      <span className="text-xs font-bold text-yellow-400 uppercase">{b.name}</span>
                    </div>
                    <button 
                      onClick={() => toggleBrawler(b)}
                      className="absolute -top-2 -right-2 bg-red-500 w-8 h-8 rounded-full text-white flex items-center justify-center font-bold shadow-lg hover:bg-red-600"
                    >
                      &times;
                    </button>
                  </>
                ) : (
                  <span className="text-slate-600 font-bold text-4xl">+</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-4">
          <button 
            disabled={selectedTeam.length !== 3 || loading}
            onClick={handleAnalyze}
            className={`brawl-gradient brawl-button brawl-card-shadow px-12 py-4 rounded-full text-slate-900 font-brawl text-2xl uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? 'Consulting AI...' : 'Analyze Synergy'}
          </button>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest">Powered by your own Gemini Key</p>
        </div>
      </div>

      {analysis && (
        <div className="bg-indigo-950 p-6 rounded-2xl border-2 border-indigo-400/30 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-xl font-brawl text-indigo-300 mb-4 flex items-center gap-2">
            <span className="w-2 h-6 bg-indigo-400 rounded-full"></span>
            SYNERGY REPORT
          </h3>
          <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
            {analysis}
          </div>
        </div>
      )}

      <h3 className="text-xl font-brawl text-slate-400 mb-4 uppercase">Select Brawlers</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {BRAWLERS.map(b => (
          <div 
            key={b.id} 
            onClick={() => toggleBrawler(b)}
            className={`cursor-pointer group relative rounded-xl overflow-hidden border-4 transition-all ${selectedTeam.find(st => st.id === b.id) ? 'border-yellow-400 scale-95 opacity-50' : 'border-slate-800 hover:border-slate-600'}`}
          >
            <img src={b.imageUrl} alt={b.name} className="w-full aspect-square object-cover" />
            <div className="absolute bottom-0 inset-x-0 bg-black/60 p-1 text-center">
              <span className="text-[10px] font-bold text-white uppercase">{b.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
