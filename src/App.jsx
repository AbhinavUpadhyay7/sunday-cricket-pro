import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import MatchSetup from './components/MatchSetup';
import LiveScorer from './components/LiveScorer';
import Scorecard from './components/Scorecard';
import ResultsTab from './components/ResultsTab';
import StatsTab from './components/StatsTab';
import Modals from './components/Modals';
import {
  DEFAULT_TEAM_A_PLAYERS,
  DEFAULT_TEAM_B_PLAYERS,
  createEmptyInnings,
  markOpenersBatted,
  processDelivery,
  getTeamPlayers,
} from './utils/cricketLogic';
import {
  loadActiveMatch,
  saveActiveMatch,
  loadHistory,
  saveHistory,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('play');

  // Match setup states
  const [teamAName, setTeamAName] = useState('Team A');
  const [teamBName, setTeamBName] = useState('Team B');
  const [tossWinner, setTossWinner] = useState('A');
  const [tossDecision, setTossDecision] = useState('BAT');
  const [totalOvers, setTotalOvers] = useState(6);
  const [customOvers, setCustomOvers] = useState('');
  const [teamAPlayers, setTeamAPlayers] = useState(DEFAULT_TEAM_A_PLAYERS);
  const [teamBPlayers, setTeamBPlayers] = useState(DEFAULT_TEAM_B_PLAYERS);
  const [newPlayerA, setNewPlayerA] = useState('');
  const [newPlayerB, setNewPlayerB] = useState('');

  // Persisted states
  const [match, setMatch] = useState(loadActiveMatch);
  const [history, setHistory] = useState(loadHistory);

  // Modal states
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedOpener1, setSelectedOpener1] = useState('');
  const [selectedOpener2, setSelectedOpener2] = useState('');
  const [selectedBowler, setSelectedBowler] = useState('');
  const [runOutWho, setRunOutWho] = useState('striker');
  const [runOutRuns, setRunOutRuns] = useState(0);
  const [runOutIsNB, setRunOutIsNB] = useState(false);
  const [editTeamAInput, setEditTeamAInput] = useState('');
  const [editTeamBInput, setEditTeamBInput] = useState('');

  useEffect(() => {
    saveActiveMatch(match);
  }, [match]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const currentInnings = match ? match.innings[match.currentInningsIndex] : null;

  const saveCompletedToHistory = (completedMatch) => {
    const cleanMatch = { ...completedMatch, undoStack: [] };
    setHistory((prev) => {
      const exists = prev.some((m) => m.id === cleanMatch.id);
      if (exists) return prev.map((m) => (m.id === cleanMatch.id ? cleanMatch : m));
      return [cleanMatch, ...prev];
    });
  };

  const handleStartMatch = () => {
    const uniqueA = [...new Set(teamAPlayers.map((p) => p.trim()).filter(Boolean))];
    const uniqueB = [...new Set(teamBPlayers.map((p) => p.trim()).filter(Boolean))];

    if (uniqueA.length < 2 || uniqueB.length < 2) {
      alert('Dono teams me kam se kam 2 unique players hone chahiye!');
      return;
    }

    const oversNum = customOvers ? Math.max(1, parseInt(customOvers, 10) || totalOvers) : totalOvers;
    const batFirstKey =
      (tossWinner === 'A' && tossDecision === 'BAT') ||
      (tossWinner === 'B' && tossDecision === 'BOWL')
        ? 'A'
        : 'B';
    const bowlFirstKey = batFirstKey === 'A' ? 'B' : 'A';

    const batPlayers = batFirstKey === 'A' ? uniqueA : uniqueB;
    const bowlPlayers = bowlFirstKey === 'A' ? uniqueA : uniqueB;

    const inn1 = markOpenersBatted(
      createEmptyInnings(batFirstKey, bowlFirstKey, batPlayers, bowlPlayers)
    );

    const newMatch = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      totalOvers: oversNum,
      tossWinner,
      tossDecision,
      teamA: { name: teamAName.trim() || 'Team A', players: uniqueA },
      teamB: { name: teamBName.trim() || 'Team B', players: uniqueB },
      currentInningsIndex: 0,
      innings: [inn1],
      status: 'LIVE',
      resultText: '',
      undoStack: [],
    };

    setMatch(newMatch);
    setSelectedOpener1(batPlayers[0]);
    setSelectedOpener2(batPlayers[1]);
    setSelectedBowler(bowlPlayers[0]);
    setPendingAction('OPENERS');
    setActiveTab('play');
  };

  const handleConfirmOpeners = () => {
    if (!match) return;
    if (!selectedOpener1 || !selectedOpener2 || selectedOpener1 === selectedOpener2 || !selectedBowler) {
      alert('Striker, Non-Striker (alag-alag) aur Bowler select karo.');
      return;
    }
    const next = structuredClone(match);
    const inn = next.innings[next.currentInningsIndex];
    if (inn.balls === 0 && inn.ballLog.length === 0) {
      Object.values(inn.battingStats).forEach((s) => {
        s.batted = false;
      });
    }
    inn.striker = selectedOpener1;
    inn.nonStriker = selectedOpener2;
    inn.currentBowler = selectedBowler;
    if (inn.battingStats[selectedOpener1]) inn.battingStats[selectedOpener1].batted = true;
    if (inn.battingStats[selectedOpener2]) inn.battingStats[selectedOpener2].batted = true;
    setMatch(next);
    setPendingAction(null);
  };

  const handleRecordDelivery = (delivery) => {
    if (!match || match.status !== 'LIVE') return;
    const { nextMatch, nextModal, matchEnded } = processDelivery(match, delivery);
    setMatch(nextMatch);
    if (matchEnded) {
      saveCompletedToHistory(nextMatch);
    }
    if (nextModal === 'NEXT_BOWLER') {
      const inn = nextMatch.innings[nextMatch.currentInningsIndex];
      const bowlPlayers = getTeamPlayers(nextMatch, inn.bowlingTeamKey);
      const nextDefault = bowlPlayers.find((p) => p !== inn.currentBowler) || bowlPlayers[0];
      setSelectedBowler(nextDefault);
    }
    setPendingAction(nextModal);
  };

  const handleSelectNextBatsman = (playerName) => {
    if (!match) return;
    const next = structuredClone(match);
    const inn = next.innings[next.currentInningsIndex];
    if (!inn.striker) inn.striker = playerName;
    else inn.nonStriker = playerName;
    inn.battingStats[playerName].batted = true;
    setMatch(next);

    if (pendingAction === 'NEXT_BATSMAN_AND_BOWLER') {
      const bowlPlayers = getTeamPlayers(next, inn.bowlingTeamKey);
      const nextDefault = bowlPlayers.find((p) => p !== inn.currentBowler) || bowlPlayers[0];
      setSelectedBowler(nextDefault);
      setPendingAction('NEXT_BOWLER');
    } else {
      setPendingAction(null);
    }
  };

  const handleSelectNextBowler = (bowlerName) => {
    if (!match) return;
    const next = structuredClone(match);
    next.innings[next.currentInningsIndex].currentBowler = bowlerName;
    setMatch(next);
    setPendingAction(null);
  };

  const handleUndo = () => {
    if (!match || !match.undoStack || match.undoStack.length === 0) return;
    const prev = match.undoStack[match.undoStack.length - 1];
    const remainingStack = match.undoStack.slice(0, -1);
    setMatch({ ...prev, undoStack: remainingStack });
    setPendingAction(null);
  };

  const handleSwapStrike = () => {
    if (!match || match.status !== 'LIVE') return;
    const next = structuredClone(match);
    const inn = next.innings[next.currentInningsIndex];
    [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];
    setMatch(next);
  };

  const handleStartSecondInnings = () => {
    if (!match) return;
    const inn1 = match.innings[0];
    const batKey = inn1.bowlingTeamKey;
    const bowlKey = inn1.battingTeamKey;
    const batPlayers = getTeamPlayers(match, batKey);
    const bowlPlayers = getTeamPlayers(match, bowlKey);

    const inn2 = markOpenersBatted(createEmptyInnings(batKey, bowlKey, batPlayers, bowlPlayers));
    const next = structuredClone(match);
    next.innings.push(inn2);
    next.currentInningsIndex = 1;
    next.status = 'LIVE';
    setMatch(next);

    setSelectedOpener1(batPlayers[0]);
    setSelectedOpener2(batPlayers[1]);
    setSelectedBowler(bowlPlayers[0]);
    setPendingAction('OPENERS');
  };

  const handleResetToNewMatch = () => {
    if (match && match.status === 'LIVE') {
      if (!window.confirm('Current live match close karke naya match setup karna hai?')) return;
    }
    setMatch(null);
    setPendingAction(null);
    setActiveTab('play');
  };

  const handleOpenEditTeams = () => {
    if (!match) return;
    setEditTeamAInput(match.teamA.name);
    setEditTeamBInput(match.teamB.name);
    setPendingAction('EDIT_TEAMS');
  };

  const handleSaveEditedTeams = () => {
    if (!match) return;
    const next = structuredClone(match);
    next.teamA.name = editTeamAInput.trim() || 'Team A';
    next.teamB.name = editTeamBInput.trim() || 'Team B';
    setMatch(next);
    setPendingAction(null);
  };

  const handleDeleteHistoryMatch = (id) => {
    if (window.confirm('Delete this match from history?')) {
      setHistory((prev) => prev.filter((x) => x.id !== id));
    }
  };

  const handleImportHistory = (importedList) => {
    setHistory((prev) => {
      const map = new Map();
      [...importedList, ...prev].forEach((m) => map.set(m.id, m));
      return Array.from(map.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 flex flex-col shadow-xl border-x border-slate-200 pb-20">
        <Header hasMatch={Boolean(match)} onNewMatch={handleResetToNewMatch} />

        <main className="flex-1 p-3.5 space-y-4">
          {activeTab === 'play' && !match && (
            <MatchSetup
              teamAName={teamAName}
              setTeamAName={setTeamAName}
              teamBName={teamBName}
              setTeamBName={setTeamBName}
              tossWinner={tossWinner}
              setTossWinner={setTossWinner}
              tossDecision={tossDecision}
              setTossDecision={setTossDecision}
              totalOvers={totalOvers}
              setTotalOvers={setTotalOvers}
              customOvers={customOvers}
              setCustomOvers={setCustomOvers}
              teamAPlayers={teamAPlayers}
              setTeamAPlayers={setTeamAPlayers}
              teamBPlayers={teamBPlayers}
              setTeamBPlayers={setTeamBPlayers}
              newPlayerA={newPlayerA}
              setNewPlayerA={setNewPlayerA}
              newPlayerB={newPlayerB}
              setNewPlayerB={setNewPlayerB}
              onStartMatch={handleStartMatch}
            />
          )}

          {activeTab === 'play' && match && currentInnings && (
            <LiveScorer
              match={match}
              currentInnings={currentInnings}
              onEditTeams={handleOpenEditTeams}
              onRecordDelivery={handleRecordDelivery}
              onOpenNBModal={() => setPendingAction('NB_RUNS')}
              onOpenRunOutModal={(isNB) => {
                setRunOutWho('striker');
                setRunOutRuns(0);
                setRunOutIsNB(isNB);
                setPendingAction('RUN_OUT');
              }}
              onOpenChangeBowler={() => {
                setSelectedBowler(currentInnings.currentBowler);
                setPendingAction('NEXT_BOWLER');
              }}
              onSwapStrike={handleSwapStrike}
              onUndo={handleUndo}
              onStartSecondInnings={handleStartSecondInnings}
              onViewScorecard={() => setActiveTab('scorecard')}
              onNewMatch={handleResetToNewMatch}
            />
          )}

          {activeTab === 'scorecard' && <Scorecard match={match} />}

          {activeTab === 'results' && (
            <ResultsTab
              history={history}
              onDeleteMatch={handleDeleteHistoryMatch}
              onImportHistory={handleImportHistory}
            />
          )}

          {activeTab === 'stats' && <StatsTab history={history} />}

          <footer className="pt-4 pb-2 text-center">
            <p className="text-xs font-bold text-slate-400 tracking-wide">
              Developed by <span className="text-emerald-700">Abhinav Upadhyay❤️</span>
            </p>
          </footer>
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} hasMatch={Boolean(match)} />
      </div>

      <Modals
        pendingAction={pendingAction}
        onClose={() => setPendingAction(null)}
        match={match}
        currentInnings={currentInnings}
        selectedOpener1={selectedOpener1}
        setSelectedOpener1={setSelectedOpener1}
        selectedOpener2={selectedOpener2}
        setSelectedOpener2={setSelectedOpener2}
        selectedBowler={selectedBowler}
        setSelectedBowler={setSelectedBowler}
        onConfirmOpeners={handleConfirmOpeners}
        onSelectNextBatsman={handleSelectNextBatsman}
        onSelectNextBowler={handleSelectNextBowler}
        onRecordDelivery={handleRecordDelivery}
        runOutWho={runOutWho}
        setRunOutWho={setRunOutWho}
        runOutRuns={runOutRuns}
        setRunOutRuns={setRunOutRuns}
        runOutIsNB={runOutIsNB}
        editTeamAInput={editTeamAInput}
        setEditTeamAInput={setEditTeamAInput}
        editTeamBInput={editTeamBInput}
        setEditTeamBInput={setEditTeamBInput}
        onSaveEditedTeams={handleSaveEditedTeams}
      />
    </div>
  );
}
