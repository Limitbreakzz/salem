import { create } from 'zustand';
import { socket } from '../lib/socket';

const SESSION_KEY = 'salem_session_v1';
const THEME_KEY = 'salem_theme_v1';

function loadSession() {
  try { const raw = localStorage.getItem(SESSION_KEY); if (!raw) return null; const p = JSON.parse(raw); return p?.roomCode && p?.token ? p : null; } catch { return null; }
}
function saveSession(s) { try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); } catch {} }
function getInitialTheme() { try { const s = localStorage.getItem(THEME_KEY); if (s === 'dark' || s === 'light') return s; } catch {} return 'light'; }
function applyTheme(t) { document.documentElement.classList.toggle('dark', t === 'dark'); try { localStorage.setItem(THEME_KEY, t); } catch {} }
function emitWithAck(event, payload) {
  return new Promise((resolve, reject) => {
    socket.emit(event, payload, (res) => (res?.ok ? resolve(res.data) : reject(new Error(res?.error || 'การเชื่อมต่อขัดข้อง'))));
  });
}

const initialTheme = getInitialTheme();
applyTheme(initialTheme);

export const useGameStore = create((set, get) => ({
  connected: socket.connected,
  gameState: null,
  savedSession: loadSession(),
  theme: initialTheme,
  rulesOpen: false,
  error: null,

  clearError: () => set({ error: null }),
  setRulesOpen: (open) => set({ rulesOpen: Boolean(open) }),
  toggleTheme: () => { const next = get().theme === 'light' ? 'dark' : 'light'; applyTheme(next); set({ theme: next }); },

  initSocketListeners: () => {
    socket.off('connect'); socket.off('disconnect'); socket.off('room:state'); socket.off('timer:tick'); socket.off('room:kicked');
    set({ connected: socket.connected });
    socket.on('connect', () => {
      set({ connected: true });
      const active = get().savedSession;
      if (get().gameState && active) emitWithAck('room:rejoin', { roomCode: active.roomCode, token: active.token }).catch(() => {});
    });
    socket.on('disconnect', () => set({ connected: false }));
    socket.on('room:state', (state) => set({ gameState: state, error: null }));
    socket.on('timer:tick', (timer) => { const cur = get().gameState; if (cur) set({ gameState: { ...cur, timer } }); });
    socket.on('room:kicked', (p) => { saveSession(null); set({ gameState: null, savedSession: null, error: p?.reason || 'คุณถูกเชิญออกจากห้อง' }); });
  },

  createRoom: async (playerName, avatar) => {
    set({ error: null });
    try {
      const data = await emitWithAck('room:create', { playerName, avatar });
      const s = { roomCode: data.roomCode, token: data.token, playerName };
      saveSession(s); set({ savedSession: s }); return true;
    } catch (e) { set({ error: e.message }); return false; }
  },
  joinRoom: async (roomCode, playerName, avatar) => {
    set({ error: null });
    try {
      const data = await emitWithAck('room:join', { roomCode, playerName, avatar });
      const s = { roomCode: data.roomCode, token: data.token, playerName };
      saveSession(s); set({ savedSession: s }); return true;
    } catch (e) { set({ error: e.message }); return false; }
  },
  rejoinSavedSession: async () => {
    const saved = get().savedSession;
    if (!saved) return;
    try { await emitWithAck('room:rejoin', { roomCode: saved.roomCode, token: saved.token }); }
    catch (e) { saveSession(null); set({ savedSession: null, error: e.message }); }
  },
  dismissSavedSession: () => { saveSession(null); set({ savedSession: null }); },
  leaveRoom: async () => { try { await emitWithAck('room:leave', {}); } catch {} saveSession(null); set({ gameState: null, savedSession: null, error: null }); },
  addBot: async () => { try { await emitWithAck('bot:add', {}); } catch (e) { set({ error: e.message }); } },
  kickPlayer: async (targetPlayerId) => { try { await emitWithAck('room:kick', { targetPlayerId }); } catch (e) { set({ error: e.message }); } },
  updateConfig: async (patch) => { try { await emitWithAck('room:updateConfig', patch); } catch (e) { set({ error: e.message }); } },
  setReady: async (ready) => { try { await emitWithAck('player:ready', { ready }); } catch (e) { set({ error: e.message }); } },
  startGame: async () => { try { await emitWithAck('game:start', {}); } catch (e) { set({ error: e.message }); } },
  drawCards: async () => { try { await emitWithAck('day:draw', {}); return true; } catch (e) { set({ error: e.message }); return false; } },
  playCard: async (cardId, targetPlayerId) => { try { await emitWithAck('day:playCard', { cardId, targetPlayerId }); return true; } catch (e) { set({ error: e.message }); return false; } },
  nightAction: async (targetPlayerId) => { try { await emitWithAck('night:action', { targetPlayerId }); return true; } catch (e) { set({ error: e.message }); return false; } },
  sendChat: async (text) => { try { await emitWithAck('chat:send', { text }); return true; } catch (e) { set({ error: e.message }); return false; } },
  playAgain: async () => { try { await emitWithAck('game:playAgain', {}); } catch (e) { set({ error: e.message }); } },
}));
