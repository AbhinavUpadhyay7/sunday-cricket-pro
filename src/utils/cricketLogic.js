export const DEFAULT_TEAM_A_PLAYERS = ['Abhinav', 'Manish', 'Sandeep', 'Nitin', 'Gupta', 'Jiyalal'];
export const DEFAULT_TEAM_B_PLAYERS = ['Vicky', 'Mahaveer', 'Chotu', 'Krishna', 'Pradeep', 'Nishant'];

export const formatOvers = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;

export const calcRunRate = (runs, balls) => {
  if (!balls) return '0.00';
  return ((runs / balls) * 6).toFixed(2);
};

export const getTeamName = (match, key) => (key === 'A' ? match.teamA.name : match.teamB.name);
export const getTeamPlayers = (match, key) => (key === 'A' ? match.teamA.players : match.teamB.players);

export function createEmptyInnings(battingTeamKey, bowlingTeamKey, battingPlayers, bowlingPlayers) {
  return {
    battingTeamKey,
    bowlingTeamKey,
    runs: 0,
    wickets: 0,
    balls: 0,
    extras: { wd: 0, nb: 0 },
    striker: battingPlayers[0] || '',
    nonStriker: battingPlayers[1] || '',
    currentBowler: bowlingPlayers[0] || '',
    battingStats: battingPlayers.reduce((acc, name) => {
      acc[name] = {
        runs: 0,
        balls: 0,
        fours: 0,
        d1: 0,
        d2: 0,
        out: false,
        dismissal: '',
        batted: false,
      };
      return acc;
    }, {}),
    bowlingStats: bowlingPlayers.reduce((acc, name) => {
      acc[name] = { balls: 0, runs: 0, wickets: 0 };
      return acc;
    }, {}),
    ballLog: [],
    completed: false,
  };
}

export function markOpenersBatted(inn) {
  const next = structuredClone(inn);
  if (next.striker && next.battingStats[next.striker]) {
    next.battingStats[next.striker].batted = true;
  }
  if (next.nonStriker && next.battingStats[next.nonStriker]) {
    next.battingStats[next.nonStriker].batted = true;
  }
  return next;
}

export function evaluateMatchState(nextMatch) {
  const innIdx = nextMatch.currentInningsIndex;
  const inn = nextMatch.innings[innIdx];
  const batPlayers = getTeamPlayers(nextMatch, inn.battingTeamKey);
  const maxWickets = batPlayers.length - 1; // No Last Man rule
  const maxBalls = nextMatch.totalOvers * 6;

  const allOut = inn.wickets >= maxWickets;
  const oversDone = inn.balls >= maxBalls;

  if (innIdx === 0) {
    if (allOut || oversDone) {
      inn.completed = true;
      nextMatch.status = 'INNINGS_BREAK';
      return { inningsEnded: true, matchEnded: false };
    }
    return { inningsEnded: false, matchEnded: false };
  }

  const target = nextMatch.innings[0].runs + 1;
  const chasingTeam = getTeamName(nextMatch, inn.battingTeamKey);
  const defendingTeam = getTeamName(nextMatch, inn.bowlingTeamKey);

  if (inn.runs >= target) {
    inn.completed = true;
    nextMatch.status = 'COMPLETED';
    const wicketsLeft = maxWickets - inn.wickets;
    nextMatch.resultText = `${chasingTeam} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`;
    return { inningsEnded: true, matchEnded: true };
  }

  if (allOut || oversDone) {
    inn.completed = true;
    nextMatch.status = 'COMPLETED';
    if (inn.runs === nextMatch.innings[0].runs) {
      nextMatch.resultText = 'Match Tied!';
    } else {
      const runDiff = nextMatch.innings[0].runs - inn.runs;
      nextMatch.resultText = `${defendingTeam} won by ${runDiff} run${runDiff === 1 ? '' : 's'}`;
    }
    return { inningsEnded: true, matchEnded: true };
  }

  return { inningsEnded: false, matchEnded: false };
}

export function processDelivery(match, { type, runs = 0, dismissedRole = 'striker' }) {
  const snapshot = structuredClone({ ...match, undoStack: [] });
  const next = structuredClone(match);
  next.undoStack = [...(match.undoStack || []).slice(-39), snapshot];

  const inn = next.innings[next.currentInningsIndex];
  const striker = inn.striker;
  const nonStriker = inn.nonStriker;
  const bowler = inn.currentBowler;

  const batStat = inn.battingStats[striker];
  const bowlStat = inn.bowlingStats[bowler];

  let isLegalBall = true;
  let shouldRotateStrike = false;
  let wicketFell = false;
  let ballLabel = '';
  let dismissedPlayerName = '';

  if (type === 'RUN') {
    inn.runs += runs;
    inn.balls += 1;
    batStat.runs += runs;
    batStat.balls += 1;
    if (runs === 4) batStat.fours += 1;
    bowlStat.balls += 1;
    bowlStat.runs += runs;
    shouldRotateStrike = runs % 2 === 1;
    ballLabel = String(runs);
  } else if (type === '1D' || type === '2D') {
    const dRuns = type === '1D' ? 1 : 2;
    inn.runs += dRuns;
    inn.balls += 1;
    batStat.runs += dRuns;
    batStat.balls += 1;
    if (type === '1D') batStat.d1 += 1;
    else batStat.d2 += 1;
    bowlStat.balls += 1;
    bowlStat.runs += dRuns;
    shouldRotateStrike = false; // 1D / 2D: Strike stays with same batsman
    ballLabel = type;
  } else if (type === 'WD') {
    isLegalBall = false;
    inn.runs += 1;
    inn.extras.wd += 1;
    bowlStat.runs += 1;
    ballLabel = 'WD';
  } else if (type === 'NB') {
    isLegalBall = false;
    inn.runs += 1 + runs;
    inn.extras.nb += 1;
    if (runs > 0) {
      batStat.runs += runs;
      if (runs === 4) batStat.fours += 1;
    }
    bowlStat.runs += 1 + runs;
    shouldRotateStrike = runs % 2 === 1;
    ballLabel = runs > 0 ? `NB+${runs}` : 'NB';
  } else if (type === 'WICKET' || type === 'SIX_OUT') {
    inn.balls += 1;
    inn.wickets += 1;
    batStat.balls += 1;
    batStat.out = true;
    batStat.dismissal = type === 'SIX_OUT' ? `6 (OUT) b ${bowler}` : `Out b ${bowler}`;
    bowlStat.balls += 1;
    bowlStat.wickets += 1;
    wicketFell = true;
    dismissedPlayerName = striker;
    ballLabel = type === 'SIX_OUT' ? '6W' : 'W';
  } else if (type === 'RUN_OUT') {
    inn.runs += runs;
    inn.balls += 1;
    inn.wickets += 1;
    batStat.runs += runs;
    batStat.balls += 1;
    bowlStat.balls += 1;
    bowlStat.runs += runs;
    dismissedPlayerName = dismissedRole === 'striker' ? striker : nonStriker;
    inn.battingStats[dismissedPlayerName].out = true;
    inn.battingStats[dismissedPlayerName].dismissal = 'Run Out';
    wicketFell = true;
    shouldRotateStrike = runs % 2 === 1;
    ballLabel = runs > 0 ? `${runs}+RO` : 'RO';
  } else if (type === 'NB_RUN_OUT') {
    // Gully rule: NB + Run Out -> Legal ball, ONLY +1 NB run, wicket falls
    isLegalBall = true;
    inn.runs += 1;
    inn.extras.nb += 1;
    inn.balls += 1;
    inn.wickets += 1;
    bowlStat.balls += 1;
    bowlStat.runs += 1;
    dismissedPlayerName = dismissedRole === 'striker' ? striker : nonStriker;
    inn.battingStats[dismissedPlayerName].out = true;
    inn.battingStats[dismissedPlayerName].dismissal = 'Run Out (NB)';
    wicketFell = true;
    shouldRotateStrike = false;
    ballLabel = 'NB+RO';
  }

  inn.ballLog.push({
    over: Math.floor((inn.balls - (isLegalBall ? 1 : 0)) / 6),
    legal: isLegalBall,
    label: ballLabel,
    bowler,
    striker,
  });

  if (shouldRotateStrike) {
    const temp = inn.striker;
    inn.striker = inn.nonStriker;
    inn.nonStriker = temp;
  }

  const overCompleted = isLegalBall && inn.balls > 0 && inn.balls % 6 === 0;
  if (overCompleted) {
    const temp = inn.striker;
    inn.striker = inn.nonStriker;
    inn.nonStriker = temp;
  }

  const { inningsEnded, matchEnded } = evaluateMatchState(next);

  let nextModal = null;
  if (wicketFell && !inningsEnded) {
    if (inn.striker === dismissedPlayerName) {
      inn.striker = '';
    } else if (inn.nonStriker === dismissedPlayerName) {
      inn.nonStriker = '';
    }
    nextModal = overCompleted ? 'NEXT_BATSMAN_AND_BOWLER' : 'NEXT_BATSMAN';
  } else if (!inningsEnded && overCompleted) {
    nextModal = 'NEXT_BOWLER';
  }

  return { nextMatch: next, nextModal, matchEnded };
}

export function aggregateCareerStats(history, query = '') {
  const batting = {};
  const bowling = {};

  history.forEach((m) => {
    (m.innings || []).forEach((inn) => {
      Object.entries(inn.battingStats || {}).forEach(([name, st]) => {
        if (!st.batted && st.balls === 0 && st.runs === 0) return;
        if (!batting[name]) {
          batting[name] = {
            name,
            matches: 0,
            runs: 0,
            balls: 0,
            fours: 0,
            d1: 0,
            d2: 0,
            outs: 0,
            hs: 0,
          };
        }
        batting[name].matches += 1;
        batting[name].runs += st.runs;
        batting[name].balls += st.balls;
        batting[name].fours += st.fours || 0;
        batting[name].d1 += st.d1 || 0;
        batting[name].d2 += st.d2 || 0;
        if (st.out) batting[name].outs += 1;
        if (st.runs > batting[name].hs) batting[name].hs = st.runs;
      });

      Object.entries(inn.bowlingStats || {}).forEach(([name, st]) => {
        if (st.balls === 0 && st.runs === 0 && st.wickets === 0) return;
        if (!bowling[name]) {
          bowling[name] = {
            name,
            matches: 0,
            balls: 0,
            runs: 0,
            wickets: 0,
            bestW: 0,
            bestR: 999,
          };
        }
        bowling[name].matches += 1;
        bowling[name].balls += st.balls;
        bowling[name].runs += st.runs;
        bowling[name].wickets += st.wickets;
        if (
          st.wickets > bowling[name].bestW ||
          (st.wickets === bowling[name].bestW && st.runs < bowling[name].bestR)
        ) {
          bowling[name].bestW = st.wickets;
          bowling[name].bestR = st.runs;
        }
      });
    });
  });

  const q = query.trim().toLowerCase();
  const batList = Object.values(batting)
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .sort((a, b) => b.runs - a.runs || a.balls - b.balls);
  const bowlList = Object.values(bowling)
    .filter((p) => !q || p.name.toLowerCase().includes(q))
    .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs);

  return { batList, bowlList };
}
