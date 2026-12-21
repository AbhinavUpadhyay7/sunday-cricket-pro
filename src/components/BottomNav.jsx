import React from 'react';
import { Play, ClipboardList, Trophy, BarChart3 } from 'lucide-react';

export default function BottomNav({ activeTab, setActiveTab, hasMatch }) {
  const tabs = [
    { id: 'play', label: hasMatch ? 'Live' : 'Setup', icon: Play },
    { id: 'scorecard', label: 'Scorecard', icon: ClipboardList },
    { id: 'results', label: 'Results', icon: Trophy },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-4 z-30">
      {tabs.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`py-2.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
              active ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
