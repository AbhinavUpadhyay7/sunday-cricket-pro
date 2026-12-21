import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { formatOvers, getTeamName, getTeamPlayers } from '../utils/cricketLogic';

export default function Modals({
  pendingAction,
  onClose,
  match,
  currentInnings,
  selectedOpener1,
  setSelectedOpener1,
  selectedOpener2,
  setSelectedOpener2,
  selectedBowler,
  setSelectedBowler,
  onConfirmOpeners,
  onSelectNextBatsman,
  onSelectNextBowler,
  onRecordDelivery,
  runOutWho,
  setRunOutWho,
  runOutRuns,
  setRunOutRuns,
  runOutIsNB,
  editTeamAInput,
  setEditTeamAInput,
  editTeamBInput,
  setEditTeamBInput,
  onSaveEditedTeams,
}) {
  if (!pendingAction || !match || !currentInnings) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl space-y-4">
        {/* OPENERS MODAL */}
        {pendingAction === 'OPENERS' && (
          <>
            <h3 className="text-base font-extrabold text-slate-900">
              Select Openers &amp; Opening Bowler
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Striker ({getTeamName(match, currentInnings.battingTeamKey)})
                </label>
                <select
                  value={selectedOpener1}
                  onChange={(e) => setSelectedOpener1(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
                >
                  {getTeamPlayers(match, currentInnings.battingTeamKey).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Non-Striker</label>
                <select
                  value={selectedOpener2}
                  onChange={(e) => setSelectedOpener2(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
                >
                  {getTeamPlayers(match, currentInnings.battingTeamKey).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Opening Bowler ({getTeamName(match, currentInnings.bowlingTeamKey)})
                </label>
                <select
                  value={selectedBowler}
                  onChange={(e) => setSelectedBowler(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
                >
                  {getTeamPlayers(match, currentInnings.bowlingTeamKey).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={onConfirmOpeners}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm"
            >
              Confirm &amp; Play
            </button>
          </>
        )}

        {/* NEXT BATSMAN MODAL */}
        {(pendingAction === 'NEXT_BATSMAN' || pendingAction === 'NEXT_BATSMAN_AND_BOWLER') && (
          <>
            <h3 className="text-base font-extrabold text-slate-900">Select Next Batsman</h3>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              {getTeamPlayers(match, currentInnings.battingTeamKey)
                .filter(
                  (p) =>
                    !currentInnings.battingStats[p]?.out &&
                    p !== currentInnings.striker &&
                    p !== currentInnings.nonStriker
                )
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => onSelectNextBatsman(p)}
                    className="py-3 px-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-300 hover:border-emerald-500 font-bold text-sm text-slate-900 text-left flex items-center justify-between"
                  >
                    <span className="truncate">{p}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </button>
                ))}
            </div>
          </>
        )}

        {/* NEXT BOWLER MODAL */}
        {pendingAction === 'NEXT_BOWLER' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Select Bowler</h3>
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              {getTeamPlayers(match, currentInnings.bowlingTeamKey).map((p) => {
                const st = currentInnings.bowlingStats[p] || { balls: 0, wickets: 0, runs: 0 };
                return (
                  <button
                    key={p}
                    onClick={() => onSelectNextBowler(p)}
                    className={`p-3 rounded-xl border text-left transition ${
                      p === currentInnings.currentBowler
                        ? 'bg-emerald-50 border-emerald-500'
                        : 'bg-slate-50 border-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    <div className="font-bold text-sm text-slate-900 truncate">{p}</div>
                    <div className="text-[11px] text-slate-500">
                      {st.wickets}-{st.runs} ({formatOvers(st.balls)})
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* NO BALL RUNS MODAL */}
        {pendingAction === 'NB_RUNS' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                No Ball (+1 Extra + Bat Runs)
              </h3>
              <button onClick={onClose} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((r) => (
                <button
                  key={r}
                  onClick={() => onRecordDelivery({ type: 'NB', runs: r })}
                  className="h-12 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 font-black text-amber-950"
                >
                  +{r}
                </button>
              ))}
            </div>
          </>
        )}

        {/* RUN OUT / NB + RUN OUT MODAL */}
        {pendingAction === 'RUN_OUT' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {runOutIsNB ? 'No Ball + Run Out' : 'Run Out Details'}
              </h3>
              <button onClick={onClose} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {runOutIsNB && (
              <div className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900">
                Gully Rule: Legal ball count hoga + sirf +1 No-Ball run add hoga.
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                Kaun Out Hua?
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setRunOutWho('striker')}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 truncate ${
                    runOutWho === 'striker'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {currentInnings.striker} *
                </button>
                <button
                  onClick={() => setRunOutWho('nonStriker')}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold border-2 truncate ${
                    runOutWho === 'nonStriker'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {currentInnings.nonStriker}
                </button>
              </div>
            </div>

            {!runOutIsNB && (
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">
                  Runs Completed Before Out
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRunOutRuns(r)}
                      className={`py-2 rounded-xl font-bold text-sm border-2 ${
                        runOutRuns === r
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() =>
                onRecordDelivery({
                  type: runOutIsNB ? 'NB_RUN_OUT' : 'RUN_OUT',
                  runs: runOutIsNB ? 0 : runOutRuns,
                  dismissedRole: runOutWho,
                })
              }
              className="w-full py-3 rounded-xl bg-rose-600 text-white font-extrabold text-sm"
            >
              Confirm {runOutIsNB ? 'NB + Run Out' : 'Run Out'}
            </button>
          </>
        )}

        {/* EDIT TEAM NAMES MID-MATCH MODAL */}
        {pendingAction === 'EDIT_TEAMS' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Edit Team Names</h3>
              <button onClick={onClose} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Team 1 Name</label>
                <input
                  type="text"
                  value={editTeamAInput}
                  onChange={(e) => setEditTeamAInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Team 2 Name</label>
                <input
                  type="text"
                  value={editTeamBInput}
                  onChange={(e) => setEditTeamBInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-bold"
                />
              </div>
            </div>
            <button
              onClick={onSaveEditedTeams}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm"
            >
              Save Names
            </button>
          </>
        )}
      </div>
    </div>
  );
}
