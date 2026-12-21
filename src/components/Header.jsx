import React from 'react';
import { Trophy } from 'lucide-react';

export default function Header({ hasMatch, onNewMatch }) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-extrabold text-slate-900 leading-none">
            Navoday Cricket App
          </h1>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            Gully Cricket • Gully Rules
          </p>
        </div>
      </div>

      {hasMatch && (
        <button
          onClick={onNewMatch}
          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
        >
          Start New Match
        </button>
      )}
    </header>
  );
}
