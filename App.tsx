
import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { BattleArena } from './components/BattleArena';
import { BrawlerCard } from './components/BrawlerCard';
import { BrawlerDetail } from './components/BrawlerDetail';
import { TeamBuilder } from './components/TeamBuilder';
import { AISettingsModal } from './components/AISettingsModal';
import { BRAWLERS } from './data/brawlers';
import { Brawler } from './types';

type View = 'arena' | 'encyclopedia' | 'teambuilder';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('arena');
  const [selectedBrawler, setSelectedBrawler] = useState<Brawler | null>(null);
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);

  const renderContent = () => {
    switch (activeView) {
      case 'arena':
        return (
          <div className="animate-in fade-in duration-500">
            <BattleArena />
          </div>
        );
      case 'encyclopedia':
        return (
          <div className="max-w-7xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
              <div>
                <h2 className="text-4xl font-brawl text-white uppercase tracking-wider">Brawler Encyclopedia</h2>
                <p className="text-slate-400 font-bold text-sm uppercase">Tap a brawler for AI strategies</p>
              </div>
              <button 
                onClick={() => setIsAiSettingsOpen(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-full border border-slate-700 text-xs font-bold uppercase tracking-widest transition-colors shadow-lg"
              >
                AI Settings
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {BRAWLERS.map(b => (
                <BrawlerCard 
                  key={b.id} 
                  brawler={b} 
                  onClick={(brawler) => setSelectedBrawler(brawler)} 
                />
              ))}
            </div>
            {selectedBrawler && (
              <BrawlerDetail 
                brawler={selectedBrawler} 
                onClose={() => setSelectedBrawler(null)}
                onOpenAiSettings={() => setIsAiSettingsOpen(true)}
              />
            )}
          </div>
        );
      case 'teambuilder':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TeamBuilder onOpenAiSettings={() => setIsAiSettingsOpen(true)} />
          </div>
        );
      default:
        return <BattleArena />;
    }
  };

  return (
    <div className="min-h-[100dvh] pb-10 bg-[#1a1a2e]">
      <Navbar />

      {/* View Switcher */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800 w-fit mx-auto shadow-2xl overflow-hidden">
          {(['arena', 'encyclopedia', 'teambuilder'] as View[]).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`px-6 py-3 rounded-xl font-brawl text-sm uppercase tracking-widest transition-all duration-300 ${
                activeView === view 
                  ? 'brawl-gradient text-slate-900 shadow-lg scale-105 z-10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {view === 'arena' ? '🎮 Battle' : view === 'encyclopedia' ? '📖 Brawlers' : '🤝 Teams'}
            </button>
          ))}
        </div>
      </div>

       <main className="max-w-7xl mx-auto mt-4 px-4">
         {renderContent()}
       </main>

       <AISettingsModal
         isOpen={isAiSettingsOpen}
         onClose={() => setIsAiSettingsOpen(false)}
       />

    </div>
  );
};

export default App;
