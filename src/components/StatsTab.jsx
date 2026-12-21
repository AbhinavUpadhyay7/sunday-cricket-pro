import React, { useState, useMemo } from 'react';
import { Award, Search } from 'lucide-react';
import { aggregateCareerStats, formatOvers, calcRunRate } from '../utils/cricketLogic';

export default function StatsTab({ history }) {
  const [subTab, setSubTab] = useState('batting');
  const [query, setQuery] = useState('');

  const { batList, bowlList } = useMemo(
    () => aggregateCareerStats(history, query),
    [history, query]
  );

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
          <Award className="w-5 h-5 text-emerald-600" />
          Player Career Stats
        </h2>
        <span className="text-xs font-semibold text-slate-500">
          From {history.length} match{history.length === 1 ? '' : 'es'}
        </span>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search player name..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-xl">
        <button
          onClick={() => setSubTab('batting')}
          className={`py-2 rounded-lg text-xs font-extrabold transition ${
            subTab === 'batting' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          Batting Leaders
        </button>
        <button
          onClick={() => setSubTab('bowling')}
          className={`py-2 rounded-lg text-xs font-extrabold transition ${
            subTab === 'bowling' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
          }`}
        >
          Bowling Leaders
        </button>
      </div>

      {subTab === 'batting' ? (
        batList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            Complete a match to see batting stats here.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-3 font-bold">Player</th>
                  <th className="py-2.5 px-2 text-right font-bold">Inn</th>
                  <th className="py-2.5 px-2 text-right font-bold">Runs</th>
                  <th className="py-2.5 px-2 text-right font-bold">HS</th>
                  <th className="py-2.5 px-2 text-right font-bold">4s</th>
                  <th className="py-2.5 px-3 text-right font-bold">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batList.map((p, idx) => (
                  <tr key={p.name}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <span className="text-slate-400 mr-1.5">#{idx + 1}</span>
                      {p.name}
                    </td>
                    <td className="py-2.5 px-2 text-right text-slate-600">{p.matches}</td>
                    <td className="py-2.5 px-2 text-right font-black text-emerald-700">{p.runs}</td>
                    <td className="py-2.5 px-2 text-right text-slate-700">{p.hs}</td>
                    <td className="py-2.5 px-2 text-right text-slate-600">{p.fours}</td>
                    <td className="py-2.5 px-3 text-right text-slate-500">
                      {p.balls ? ((p.runs / p.balls) * 100).toFixed(0) : '0'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : bowlList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Complete a match to see bowling stats here.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-3 font-bold">Player</th>
                <th className="py-2.5 px-2 text-right font-bold">Ov</th>
                <th className="py-2.5 px-2 text-right font-bold">Wkts</th>
                <th className="py-2.5 px-2 text-right font-bold">Runs</th>
                <th className="py-2.5 px-3 text-right font-bold">Econ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bowlList.map((p, idx) => (
                <tr key={p.name}>
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    <span className="text-slate-400 mr-1.5">#{idx + 1}</span>
                    {p.name}
                  </td>
                  <td className="py-2.5 px-2 text-right text-slate-600">{formatOvers(p.balls)}</td>
                  <td className="py-2.5 px-2 text-right font-black text-emerald-700">
                    {p.wickets}
                  </td>
                  <td className="py-2.5 px-2 text-right text-slate-600">{p.runs}</td>
                  <td className="py-2.5 px-3 text-right text-slate-500">
                    {calcRunRate(p.runs, p.balls)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
