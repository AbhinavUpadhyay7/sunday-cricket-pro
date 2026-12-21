import React from 'react';
import { Pencil, Sparkles, Users, Trash2, Plus, Play } from 'lucide-react';

export default function MatchSetup({
  teamAName,
  setTeamAName,
  teamBName,
  setTeamBName,
  tossWinner,
  setTossWinner,
  tossDecision,
  setTossDecision,
  totalOvers,
  setTotalOvers,
  customOvers,
  setCustomOvers,
  teamAPlayers,
  setTeamAPlayers,
  teamBPlayers,
  setTeamBPlayers,
  newPlayerA,
  setNewPlayerA,
  newPlayerB,
  setNewPlayerB,
  onStartMatch,
}) {
  const addPlayer = (team) => {
    if (team === 'A') {
      const name = newPlayerA.trim();
      if (!name || teamAPlayers.includes(name)) return;
      setTeamAPlayers([...teamAPlayers, name]);
      setNewPlayerA('');
    } else {
      const name = newPlayerB.trim();
      if (!name || teamBPlayers.includes(name)) return;
      setTeamBPlayers([...teamBPlayers, name]);
      setNewPlayerB('');
    }
  };

  const updatePlayerName = (team, idx, value) => {
    if (team === 'A') {
      const next = [...teamAPlayers];
      next[idx] = value;
      setTeamAPlayers(next);
    } else {
      const next = [...teamBPlayers];
      next[idx] = value;
      setTeamBPlayers(next);
    }
  };

  const removePlayer = (team, idx) => {
    if (team === 'A') {
      if (teamAPlayers.length <= 2) return;
      setTeamAPlayers(teamAPlayers.filter((_, i) => i !== idx));
    } else {
      if (teamBPlayers.length <= 2) return;
      setTeamBPlayers(teamBPlayers.filter((_, i) => i !== idx));
    }
  };

  return (
    <div className="space-y-4">
      {/* Toss Section AT THE TOP */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Toss &amp; Decision
          </h2>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5">
            Who Won the Toss?
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTossWinner('A')}
              className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 transition truncate ${
                tossWinner === 'A'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {teamAName.trim() || 'Team A'}
            </button>
            <button
              onClick={() => setTossWinner('B')}
              className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 transition truncate ${
                tossWinner === 'B'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {teamBName.trim() || 'Team B'}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5">
            Elected To
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setTossDecision('BAT')}
              className={`py-2.5 rounded-xl text-sm font-bold border-2 transition ${
                tossDecision === 'BAT'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Bat 1st
            </button>
            <button
              onClick={() => setTossDecision('BOWL')}
              className={`py-2.5 rounded-xl text-sm font-bold border-2 transition ${
                tossDecision === 'BOWL'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              Bowl 1st
            </button>
          </div>
        </div>
      </section>

      {/* Editable Team Names */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Pencil className="w-4 h-4 text-emerald-600" />
            Team Names (Editable)
          </h2>
          <span className="text-[11px] font-semibold text-slate-400">Tap to rename</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Team 1
            </label>
            <input
              type="text"
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              placeholder="Team A"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
              Team 2
            </label>
            <input
              type="text"
              value={teamBName}
              onChange={(e) => setTeamBName(e.target.value)}
              placeholder="Team B"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
        </div>
      </section>

      {/* Overs Selector */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
        <h2 className="text-sm font-extrabold text-slate-900">Match Overs</h2>
        <div className="flex flex-wrap gap-2">
          {[4, 6, 8, 10, 12].map((ov) => (
            <button
              key={ov}
              onClick={() => {
                setTotalOvers(ov);
                setCustomOvers('');
              }}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition ${
                !customOvers && totalOvers === ov
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {ov} Ov
            </button>
          ))}
          <input
            type="number"
            min="1"
            max="50"
            placeholder="Custom"
            value={customOvers}
            onChange={(e) => setCustomOvers(e.target.value)}
            className="w-24 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="pt-1 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
            1D/2D: Same Strike
          </span>
          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200">
            6 = OUT
          </span>
          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
            No Last Man
          </span>
          <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200">
            NB+RO = Legal +1
          </span>
        </div>
      </section>

      {/* Squads */}
      {[
        {
          key: 'A',
          title: teamAName.trim() || 'Team A',
          players: teamAPlayers,
          input: newPlayerA,
          setInput: setNewPlayerA,
        },
        {
          key: 'B',
          title: teamBName.trim() || 'Team B',
          players: teamBPlayers,
          input: newPlayerB,
          setInput: setNewPlayerB,
        },
      ].map((team) => (
        <section
          key={team.key}
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600" />
              {team.title} Players
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {team.players.length} Players (All Out at {Math.max(1, team.players.length - 1)})
            </span>
          </div>

          <div className="space-y-1.5">
            {team.players.map((p, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 w-5 text-right">{idx + 1}.</span>
                <input
                  type="text"
                  value={p}
                  onChange={(e) => updatePlayerName(team.key, idx, e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
                <button
                  onClick={() => removePlayer(team.key, idx)}
                  disabled={team.players.length <= 2}
                  className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                  title="Remove player"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={team.input}
              onChange={(e) => team.setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPlayer(team.key)}
              placeholder={`Add player to ${team.title}...`}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              onClick={() => addPlayer(team.key)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center gap-1 hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </section>
      ))}

      <button
        onClick={onStartMatch}
        className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-extrabold text-base shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition"
      >
        <Play className="w-5 h-5 fill-current" />
        Start Match
      </button>
    </div>
  );
}
