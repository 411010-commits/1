
import React from 'react';
import { Brawler, Rarity } from '../types';

interface BrawlerCardProps {
  brawler: Brawler;
  onClick: (brawler: Brawler) => void;
}

const getRarityColor = (rarity: Rarity) => {
  switch (rarity) {
    case Rarity.COMMON: return 'bg-sky-500';
    case Rarity.RARE: return 'bg-green-500';
    case Rarity.SUPER_RARE: return 'bg-blue-600';
    case Rarity.EPIC: return 'bg-purple-500';
    case Rarity.MYTHIC: return 'bg-red-500';
    case Rarity.LEGENDARY: return 'bg-yellow-500';
    default: return 'bg-slate-500';
  }
};

export const BrawlerCard: React.FC<BrawlerCardProps> = ({ brawler, onClick }) => {
  return (
    <div 
      onClick={() => onClick(brawler)}
      className="group relative bg-slate-800 rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-200 hover:scale-105 brawl-card-shadow active:translate-y-1 active:shadow-none"
    >
      <div className={`h-2 ${getRarityColor(brawler.rarity)}`} />
      <div className="p-4 flex flex-col items-center">
        <img 
          src={brawler.imageUrl} 
          alt={brawler.name} 
          className="w-32 h-32 rounded-xl mb-3 object-cover shadow-lg border-2 border-slate-700"
        />
        <h3 className="text-xl font-brawl tracking-wide mb-1 uppercase text-white group-hover:text-yellow-400 transition-colors">
          {brawler.name}
        </h3>
        <span className={`text-xs font-bold px-2 py-1 rounded uppercase bg-opacity-20 ${getRarityColor(brawler.rarity).replace('bg-', 'text-')}`}>
          {brawler.rarity}
        </span>
        <div className="mt-2 text-xs text-slate-400 font-bold uppercase">{brawler.class}</div>
      </div>
    </div>
  );
};
