
import React from 'react';
import { AppSection } from '../types';

interface SidebarProps {
  currentSection: AppSection;
  onSectionChange: (section: AppSection) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentSection, onSectionChange }) => {
  const menuItems = [
    { id: AppSection.WORKSPACE, icon: 'fa-wand-magic-sparkles', label: 'Mythos Forge' },
    { id: AppSection.SEARCH, icon: 'fa-book-atlas', label: 'Archival Search' },
    { id: AppSection.LIBRARY, icon: 'fa-scroll', label: 'Your Library' },
  ];

  return (
    <aside className="w-64 glass h-screen flex flex-col border-r border-slate-800 fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-cinzel font-bold text-indigo-400 tracking-wider">MYTHOS</h1>
        <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">Architect</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onSectionChange(item.id)}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
              currentSection === item.id
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <i className={`fas ${item.icon} w-6`}></i>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-indigo-950/30 rounded-xl p-4 border border-indigo-500/10">
          <p className="text-xs text-indigo-300 font-semibold mb-1 uppercase">Gemini Powered</p>
          <p className="text-[10px] text-slate-400">Harnessing the power of Gemini 3 Flash & Pro models.</p>
        </div>
      </div>
    </aside>
  );
};
