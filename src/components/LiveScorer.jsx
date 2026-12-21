import React, { useMemo } from 'react';
import {
  Pencil,
  Trophy,
  ArrowLeftRight,
  ShieldAlert,
  RotateCcw,
} from 'lucide-react';
import { formatOvers, calcRunRate, getTeamName } from '../utils/cricketLogic';

export default function LiveScorer({
  match,
  currentInnings,
  onEditTeams,
  onRecordDelivery,
  onOpenNBModal,
  onOpenRunOutModal,
  onOpenChangeBowler,
  onSwapStrike,
  onUndo,
  onStartSecondInnings,
  onViewScorecard,
  onNewMatch,
}) {
  const currentOverBalls = useMemo(() => {
    if (!currentInnings) return [];
    const currentOverNum = Math.floor(currentInnings.balls / 6);
    const ballsInOver = currentInnings.ballLog.filter((b) => b.over === currentOverNum);
    if (ballsInOver.length === 0 && currentInnings.balls > 0 && currentInnings.balls % 6 === 0) {
      return currentInnings.ballLog.filter((b) => b.over === currentOverNum - 1);
    }
    return ballsInOver;
  }, [currentInnings]);

  const bw = currentInnings.currentBowler;
  const bst = currentInnings.bowlingStats[bw] || { balls: 0, runs: 0, wickets: 0 };

  return (
    <div className="space-y-3.5">
      {/* Scoreboard Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-900 truncate">
                {match.teamA.name} vs {match.teamB.name}
              </span>
              <button
                onClick={onEditTeams}
                className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600"
                title="Edit Team Names"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {match.currentInningsIndex === 0 ? '1st Innings' : '2nd Innings'} •{' '}
              {getTeamName(match, currentInnings.battingTeamKey)} Batting
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            {match.totalOvers} Ov
          </span>
        </div>

        {/* Big Score */}
        <div className="py-3 flex items-end justify-between">
          <div>
            <div className="text-5xl font-black tracking-tight text-slate-900 leading-none">
              {currentInnings.runs}
              <span className="text-slate-400 font-bold text-3xl">/{currentInnings.wickets}</span>
            </div>
            <div className="text-sm font-bold text-slate-600 mt-1.5">
              Overs: <span className="text-slate-900">{formatOvers(currentInnings.balls)}</span> /{' '}
              {match.totalOvers}.0
            </div>
          </div>
          <div className="text-right space-y-1">
            <div className="text-xs font-bold text-slate-500">
              CRR:{' '}
              <span className="text-slate-900">
                {calcRunRate(currentInnings.runs, currentInnings.balls)}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Extras: {currentInnings.extras.wd + currentInnings.extras.nb}
            </div>
          </div>
        </div>

        {/* 2nd Innings Target Banner */}
        {match.currentInningsIndex === 1 && match.status === 'LIVE' && (() => {
          const target = match.innings[0].runs + 1;
          const need = Math.max(0, target - currentInnings.runs);
          const ballsLeft = Math.max(0, match.totalOvers * 6 - currentInnings.balls);
          const rrr = ballsLeft > 0 ? ((need / ballsLeft) * 6).toFixed(2) : '0.00';
          return (
            <div className="mt-1 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs font-bold text-amber-950">
              <span>Target: {target}</span>
              <span>
                Need {need} off {ballsLeft}b (RRR {rrr})
              </span>
            </div>
          );
        })()}

        {/* This Over */}
        <div className="mt-3 pt-2.5 border-t border-slate-100">
          <div className="text-[11px] font-bold text-slate-400 uppercase mb-1.5">This Over</div>
          <div className="flex flex-wrap gap-1.5 min-h-[28px]">
            {currentOverBalls.length === 0 ? (
              <span className="text-xs text-slate-400 italic">Waiting for first ball...</span>
            ) : (
              currentOverBalls.map((b, i) => {
                let style = 'bg-slate-100 text-slate-800 border-slate-300';
                if (b.label.includes('W') || b.label.includes('RO')) {
                  style = 'bg-rose-600 text-white border-rose-600';
                } else if (b.label === '4') {
                  style = 'bg-emerald-600 text-white border-emerald-600';
                } else if (b.label === '1D' || b.label === '2D') {
                  style = 'bg-indigo-600 text-white border-indigo-600';
                } else if (b.label.startsWith('WD') || b.label.startsWith('NB')) {
                  style = 'bg-amber-100 text-amber-900 border-amber-300';
                }
                return (
                  <span
                    key={i}
                    className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${style}`}
                  >
                    {b.label}
                  </span>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Innings Break */}
      {match.status === 'INNINGS_BREAK' && (
        <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 text-center space-y-3">
          <h3 className="text-lg font-black text-amber-950">1st Innings Complete!</h3>
          <p className="text-sm font-semibold text-amber-900">
            {getTeamName(match, match.innings[0].battingTeamKey)} scored{' '}
            <span className="font-black">
              {match.innings[0].runs}/{match.innings[0].wickets}
            </span>{' '}
            ({formatOvers(match.innings[0].balls)} ov).
            <br />
            Target for {getTeamName(match, match.innings[0].bowlingTeamKey)}:{' '}
            <span className="font-black">{match.innings[0].runs + 1} runs</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={onUndo}
              className="px-4 py-3 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-sm"
            >
              Undo Last Ball
            </button>
            <button
              onClick={onStartSecondInnings}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm shadow"
            >
              Start 2nd Innings →
            </button>
          </div>
        </section>
      )}

      {/* Match Completed */}
      {match.status === 'COMPLETED' && (
        <section className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 text-center space-y-3">
          <Trophy className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="text-xl font-black text-emerald-950">{match.resultText}</h3>
          <p className="text-xs font-semibold text-emerald-800">
            Match automatically saved to Results &amp; Career Stats!
          </p>
          <div className="flex gap-2 pt-1">
            <button
              onClick={onViewScorecard}
              className="flex-1 py-3 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-sm"
            >
              View Scorecard
            </button>
            <button
              onClick={onNewMatch}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm shadow"
            >
              New Match
            </button>
          </div>
        </section>
      )}

      {/* Live Controls */}
      {match.status === 'LIVE' && (
        <>
          {/* On Crease & Current Bowler */}
          <section className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                On Crease
              </span>
              <button
                onClick={onSwapStrike}
                className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Strike
              </button>
            </div>

            {[
              { role: 'striker', name: currentInnings.striker },
              { role: 'nonStriker', name: currentInnings.nonStriker },
            ].map(({ role, name }) => {
              const st = currentInnings.battingStats[name] || { runs: 0, balls: 0 };
              const isStriker = role === 'striker';
              return (
                <div
                  key={role}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                    isStriker
                      ? 'bg-emerald-50/80 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isStriker ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    />
                    <span className="font-bold text-sm text-slate-900 truncate">
                      {name || 'Select Batter'} {isStriker ? '*' : ''}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-black text-sm text-slate-900">{st.runs}</span>
                    <span className="text-xs text-slate-500 font-semibold ml-1">({st.balls})</span>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-white">
                  BOWL
                </span>
                <span className="font-bold text-sm truncate">{bw}</span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-bold text-slate-200">
                  {bst.wickets}-{bst.runs} ({formatOvers(bst.balls)})
                </span>
                <button
                  onClick={onOpenChangeBowler}
                  className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-100"
                >
                  Change
                </button>
              </div>
            </div>
          </section>

          {/* Thumb-Friendly Scoring Keypad */}
          <section className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm space-y-2.5">
            {/* Standard Runs */}
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((r) => (
                <button
                  key={r}
                  onClick={() => onRecordDelivery({ type: 'RUN', runs: r })}
                  className={`h-14 rounded-xl font-black text-xl border-2 active:scale-95 transition ${
                    r === 4
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            {/* Gully Specials */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onRecordDelivery({ type: '1D' })}
                className="h-14 rounded-xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-300 text-indigo-900 font-black active:scale-95 transition flex flex-col items-center justify-center leading-tight"
              >
                <span className="text-base">1D</span>
                <span className="text-[10px] font-bold text-indigo-600">Same Strike</span>
              </button>
              <button
                onClick={() => onRecordDelivery({ type: '2D' })}
                className="h-14 rounded-xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-300 text-indigo-900 font-black active:scale-95 transition flex flex-col items-center justify-center leading-tight"
              >
                <span className="text-base">2D</span>
                <span className="text-[10px] font-bold text-indigo-600">Same Strike</span>
              </button>
              <button
                onClick={() => onRecordDelivery({ type: 'SIX_OUT' })}
                className="h-14 rounded-xl bg-rose-600 hover:bg-rose-700 border-2 border-rose-700 text-white font-black active:scale-95 transition flex flex-col items-center justify-center leading-tight shadow-sm"
              >
                <span className="text-base">6 (OUT)</span>
                <span className="text-[10px] font-semibold text-rose-100">0 Runs • Wkt</span>
              </button>
            </div>

            {/* Extras & Wickets */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => onRecordDelivery({ type: 'WD' })}
                className="h-12 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-extrabold text-sm active:scale-95 transition"
              >
                WD +1
              </button>
              <button
                onClick={onOpenNBModal}
                className="h-12 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-extrabold text-sm active:scale-95 transition"
              >
                NB +1
              </button>
              <button
                onClick={() => onRecordDelivery({ type: 'WICKET' })}
                className="h-12 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-700 font-extrabold text-sm active:scale-95 transition"
              >
                WICKET
              </button>
              <button
                onClick={() => onOpenRunOutModal(false)}
                className="h-12 rounded-xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 text-rose-700 font-extrabold text-xs active:scale-95 transition leading-tight"
              >
                RUN OUT
              </button>
            </div>

            {/* NB + Run Out & UNDO */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                onClick={() => onOpenRunOutModal(true)}
                className="h-11 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 font-extrabold text-xs active:scale-95 transition flex items-center justify-center gap-1"
              >
                <ShieldAlert className="w-4 h-4 text-sky-700" />
                NB + Run Out (Legal +1)
              </button>
              <button
                onClick={onUndo}
                disabled={!match.undoStack || match.undoStack.length === 0}
                className="h-11 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                UNDO
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
