export const STORAGE_KEYS = {
  ACTIVE_MATCH: 'scp_active_match_v2',
  HISTORY: 'scp_match_history_v2',
};

export function loadActiveMatch() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_MATCH);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveActiveMatch(match) {
  try {
    if (match) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_MATCH, JSON.stringify(match));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_MATCH);
    }
  } catch (e) {
    console.error('Failed saving active match:', e);
  }
}

export function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed saving history:', e);
  }
}

export function downloadHistoryBackup(history) {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Sunday Cricket Pro',
    history,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sunday-cricket-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
