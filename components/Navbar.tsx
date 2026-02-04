
import React from 'react';

export const Navbar: React.FC = () => {
  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50 p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center text-slate-900 font-brawl text-2xl shadow-inner">B</div>
          <h1 className="text-2xl font-brawl tracking-wider text-yellow-400">BRAWL MASTER</h1>
        </div>
        <div className="hidden md:block text-slate-500 font-bold uppercase text-xs tracking-[0.3em]">
          Battle Arena Edition
        </div>
      </div>
    </nav>
  );
};
