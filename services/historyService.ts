import { SavedSession } from '../types';

const STORAGE_KEY = 'studybuddy_history_v1';
const MAX_HISTORY_ITEMS = 10;

export const getHistory = (): SavedSession[] => {
  try {
    const item = localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : [];
  } catch (e) {
    console.error("Failed to load history", e);
    return [];
  }
};

export const saveSessionToHistory = (session: SavedSession): SavedSession[] => {
  try {
    const current = getHistory();
    // Filter out duplicates by ID if updating, then add new to top
    const filtered = current.filter(s => s.id !== session.id);
    const updated = [session, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to save history", e);
    return [];
  }
};

export const deleteSessionFromHistory = (id: string): SavedSession[] => {
  try {
    const current = getHistory();
    const updated = current.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
};
