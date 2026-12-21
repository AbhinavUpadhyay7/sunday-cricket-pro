import React from 'react';
import { ClipboardList, Trophy } from 'lucide-react';
import { formatOvers, calcRunRate, getTeamName } from '../utils/cricketLogic';

export default function Scorecard({ match }) {
  if (!match) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <p className="text-slate-600 font-medium">Abhi koi active match chalu nahi hai</p>
        <p className="text-xs text-slate-400 mt-1">
          Match start karo ya Results tab me purane scorecards dekho.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900">
            {match.teamA.name} vs {match.teamB.name}
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {match.totalOvers} Overs
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Toss: {getTeamName(match, match.tossWinner)} won &amp; elected to{' '}
          {match.tossDecision === 'BAT' ? 'Bat' : 'Bowl'} 1st
        </p>
        {match.resultText && (
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{match.resultText}</span>
          </div>
        )}
      </div>

      {match.innings.map((inn, idx) => {
        const batTeam = getTeamName(match, inn.battingTeamKey);
        const bowlTeam = getTeamName(match, inn.bowlingTeamKey);
        const batters = Object.entries(inn.battingStats).filter(
          ([, s]) => s.batted || s.balls > 0 || s.runs > 0
        );
        const bowlers = Object.entries(inn.bowlingStats).filter(
          ([, s]) => s.balls > 0 || s.runs > 0 || s.wickets > 0
        );

        return (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
          >
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold">
                  {idx === 0 ? '1st Innings' : '2nd Innings'}
                </span>
                <h4 className="font-bold text-base leading-tight">{batTeam}</h4>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold">
                  {inn.runs}/{inn.wickets}
                </div>
                <div className="text-xs text-slate-300">
                  ({formatOvers(inn.balls)} ov • RR {calcRunRate(inn.runs, inn.balls)})
                </div>
              </div>
            </div>

            <div className="p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                Batting
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-1.5 px-1 font-semibold">Batter</th>
                      <th className="py-1.5 px-1 text-right font-semibold">R</th>
                      <th className="py-1.5 px-1 text-right font-semibold">B</th>
                      <th className="py-1.5 px-1 text-right font-semibold">4s</th>
                      <th className="py-1.5 px-1 text-right font-semibold">1D/2D</th>
                      <th className="py-1.5 px-1 text-right font-semibold">SR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {batters.map(([name, st]) => {
                      const sr = st.balls ? ((st.runs / st.balls) * 100).toFixed(0) : '0';
                      return (
                        <tr key={name}>
                          <td className="py-2 px-1">
                            <div className="font-semibold text-slate-900">
                              {name} {!st.out ? '*' : ''}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {st.out ? st.dismissal : 'Not Out'}
                            </div>
                          </td>
                          <td className="py-2 px-1 text-right font-bold text-slate-900">
                            {st.runs}
                          </td>
                          <td className="py-2 px-1 text-right text-slate-600">{st.balls}</td>
                          <td className="py-2 px-1 text-right text-slate-600">{st.fours || 0}</td>
                          <td className="py-2 px-1 text-right text-slate-600">
                            {(st.d1 || 0) + (st.d2 || 0)}
                          </td>
                          <td className="py-2 px-1 text-right text-slate-500">{sr}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between text-xs text-slate-600">
                <span>Extras</span>
                <span className="font-semibold">
                  {inn.extras.wd + inn.extras.nb} (WD {inn.extras.wd}, NB {inn.extras.nb})
                </span>
              </div>

              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-4 mb-1.5 px-1">
                Bowling ({bowlTeam})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-1.5 px-1 font-semibold">Bowler</th>
                      <th className="py-1.5 px-1 text-right font-semibold">O</th>
                      <th className="py-1.5 px-1 text-right font-semibold">R</th>
                      <th className="py-1.5 px-1 text-right font-semibold">W</th>
                      <th className="py-1.5 px-1 text-right font-semibold">Econ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bowlers.map(([name, st]) => (
                      <tr key={name}>
                        <td className="py-2 px-1 font-semibold text-slate-900">{name}</td>
                        <td className="py-2 px-1 text-right text-slate-600">
                          {formatOvers(st.balls)}
                        </td>
                        <td className="py-2 px-1 text-right text-slate-600">{st.runs}</td>
                        <td className="py-2 px-1 text-right font-bold text-emerald-700">
                          {st.wickets}
                        </td>
                        <td className="py-2 px-1 text-right text-slate-500">
                          {calcRunRate(st.runs, st.balls)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
