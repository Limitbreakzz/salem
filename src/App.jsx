import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { RulesModal } from './components/CommonUI';
import { sound } from './lib/sound';
import { HomePage } from './pages/HomePage';
import { LobbyPage } from './pages/LobbyPage';
import { PlayingPage } from './pages/PlayingPage';
import { ResultPage } from './pages/ResultPage';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const { gameState, initSocketListeners } = useGameStore();
  useEffect(() => { initSocketListeners(); }, [initSocketListeners]);
  useEffect(() => {
    const onGlobalClick = (e) => { const btn = e.target?.closest?.('button'); if (btn && !btn.disabled) sound.click(); };
    document.addEventListener('click', onGlobalClick, true);
    return () => document.removeEventListener('click', onGlobalClick, true);
  }, []);

  const phaseKey = gameState?.phase ?? 'HOME';
  const renderPage = () => {
    if (!gameState) return <HomePage />;
    if (gameState.phase === 'LOBBY') return <LobbyPage />;
    if (gameState.phase === 'DAY' || gameState.phase === 'NIGHT') return <PlayingPage />;
    if (gameState.phase === 'RESULT') return <ResultPage />;
    return <HomePage />;
  };

  return (
    <div className="min-h-screen bg-[var(--bg-table)] text-[var(--ink-primary)]">
      <AnimatePresence mode="wait">
        <motion.main key={phaseKey} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          {renderPage()}
        </motion.main>
      </AnimatePresence>
      <RulesModal />
    </div>
  );
}
