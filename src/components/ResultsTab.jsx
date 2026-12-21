import React, { useState, useRef } from 'react';
import { Trophy, Download, Upload, Trash2, ChevronRight } from 'lucide-react';
import { formatOvers, getTeamName } from '../utils/cricketLogic';
import { downloadHistoryBackup } from '../utils/storage';
import Scorecard from './Scorecard';

export default function ResultsTab({ history, onDeleteMatch, onImportHistory }) {
  const [selectedMatch, setSelectedMatch] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const list = Array.isArray(parsed) ? parsed : parsed.history;
        if (!Array.isArray(list)) throw new Error('Invalid format');
        onImportHistory(list);
        alert('Backup successfully import ho gaya!');
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900">
          Saved Matches ({history.length})
        </h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => downloadHistoryBackup(history)}
            disabled={history.length === 0}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Backup
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" /> Restore
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {selectedMatch ? (
        <div className="space-y-3">
          <button
            onClick={() => setSelectedMatch(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            ← Back to Results List
          </button>
          <Scorecard match={selectedMatch} />
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700">Koi completed match nahi hai</p>
          <p className="text-xs text-slate-500 mt-1">
            Jaise hi match finish hoga, result &amp; full scorecard yahan permanently save ho
            jayega.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {history.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    {new Date(m.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    • {m.totalOvers} Overs
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {m.teamA.name} vs {m.teamB.name}
                  </h3>
                </div>
                <button
                  onClick={() => onDeleteMatch(m.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600"
                  title="Delete match"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1 text-xs font-bold text-slate-700">
                {m.innings.map((inn, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{getTeamName(m, inn.battingTeamKey)}</span>
                    <span>
                      {inn.runs}/{inn.wickets} ({formatOvers(inn.balls)})
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-700">{m.resultText}</span>
                <button
                  onClick={() => setSelectedMatch(m)}
                  className="text-xs font-bold text-slate-700 flex items-center gap-0.5 hover:text-emerald-700"
                >
                  Scorecard <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
