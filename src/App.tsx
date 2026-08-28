import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DrawItem, GameMode, GameType, MarketType, PredictionResult, ServerItem, StatsSummary } from './types';
import { Header } from './components/Header';
import { GameAccordions } from './components/GameAccordions';
import { ProTradersCard } from './components/ProTradersCard';
import { Leaderboard } from './components/Leaderboard';
import { MarketSelectView } from './components/MarketSelectView';
import { ServerSelectView } from './components/ServerSelectView';
import { SignalView } from './components/SignalView';
import { PasscodeModal } from './components/PasscodeModal';
import {
  generatePeriodId,
  generatePrediction,
  generateSyntheticHistory,
  getEffectiveTargetWinRate
} from './utils/predictionEngine';
import { predictionStorage } from './utils/predictionStorage';
import { soundService } from './utils/audio';

export function App() {
  // Navigation & selection state
  const [selectedGameType, setSelectedGameType] = useState<GameType | null>(null);
  const [selectedGameMode, setSelectedGameMode] = useState<GameMode | null>(null);
  const [selectedMarket, setSelectedMarket] = useState<MarketType | null>(null);
  const [selectedServer, setSelectedServer] = useState<ServerItem | null>(null);

  // VIP & Modals
  const [isVIPModalOpen, setIsVIPModalOpen] = useState(false);
  const [isVIPUnlocked, setIsVIPUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vortex_vip_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  // Sound
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vortex_sound_enabled') !== 'false';
    } catch {
      return true;
    }
  });

  // Timers & Active period state
  const [timers, setTimers] = useState({
    wingo30s: 30,
    oneMin: 60,
    threeMin: 180,
    fiveMin: 300,
    tenMin: 600
  });

  const [currentPeriod, setCurrentPeriod] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(30);
  const [totalSeconds, setTotalSeconds] = useState(30);
  const [history, setHistory] = useState<DrawItem[]>([]);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Sound toggle handler
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem('vortex_sound_enabled', String(next));
    } catch {}
  };

  // Main timer tick loop
  useEffect(() => {
    const tick = () => {
      const gType = selectedGameType || 'WINGO';
      const gMode = selectedGameMode || '30S';
      const info = generatePeriodId(gType, gMode);

      // Update countdown clocks
      const now = new Date();
      const curSec = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();

      setTimers({
        wingo30s: 30 - (curSec % 30),
        oneMin: 60 - (curSec % 60),
        threeMin: 180 - (curSec % 180),
        fiveMin: 300 - (curSec % 300),
        tenMin: 600 - (curSec % 600)
      });

      // Check if period rolled over
      if (info.currentPeriod !== currentPeriod) {
        if (currentPeriod) {
          soundService.playPeriodBeep(soundEnabled);
        }
        setCurrentPeriod(info.currentPeriod);
      }

      setSecondsRemaining(info.secondsRemaining);
      setTotalSeconds(info.totalSeconds);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [selectedGameType, selectedGameMode, currentPeriod, soundEnabled]);

  // Fetch or generate draw history & predictions for active server
  const refreshPrediction = useCallback(() => {
    if (!selectedServer || !selectedGameType || !selectedGameMode || !selectedMarket || !currentPeriod) {
      return;
    }

    setIsAnalyzing(true);
    const synthHistory = generateSyntheticHistory(selectedGameType, selectedGameMode, 15);
    setHistory(synthHistory);

    // Evaluate history and train brain model
    predictionStorage.evaluateHistory(
      selectedGameType,
      selectedGameMode,
      selectedMarket,
      selectedServer.id,
      !!selectedServer.isVIP,
      synthHistory,
      (p) => generatePrediction(selectedServer, p, selectedGameMode, selectedMarket, selectedGameType)
    );

    // Generate active signal
    const nextPred = generatePrediction(
      selectedServer,
      currentPeriod,
      selectedGameMode,
      selectedMarket,
      selectedGameType
    );

    setTimeout(() => {
      setPrediction(nextPred);
      setIsAnalyzing(false);
    }, 450);
  }, [selectedServer, selectedGameType, selectedGameMode, selectedMarket, currentPeriod]);

  // Trigger prediction refresh on period change or server switch
  useEffect(() => {
    if (selectedServer && selectedGameType && selectedGameMode && selectedMarket && currentPeriod) {
      refreshPrediction();
    }
  }, [selectedServer, selectedGameType, selectedGameMode, selectedMarket, currentPeriod, refreshPrediction]);

  // Calculate live accuracy statistics for active server
  const stats = useMemo<StatsSummary>(() => {
    if (!selectedServer || !selectedGameType || !selectedGameMode || !selectedMarket) {
      return { winRate: 94, wins: 9, losses: 1, total: 10 };
    }

    const baseWinRate = getEffectiveTargetWinRate(
      selectedServer.id,
      selectedGameType,
      selectedGameMode,
      !!selectedServer.isVIP
    );

    let wins = 0;
    let losses = 0;
    const slice = history.slice(0, 10);

    slice.forEach((item) => {
      const pastPred = predictionStorage.getSavedPredictions()[
        `${selectedGameType}-${selectedGameMode}-${selectedMarket}-${selectedServer.isVIP ? 'vip' : 'public'}-${selectedServer.id}-${item.period}`
      ] || prediction;

      if (predictionStorage.checkWin(pastPred, item, selectedMarket)) {
        wins++;
      } else {
        losses++;
      }
    });

    if (slice.length === 0) {
      wins = Math.round(baseWinRate / 10);
      losses = 10 - wins;
    }

    const total = wins + losses || 10;
    const computedWinRate = Math.round((wins / total) * 100) || baseWinRate;

    return {
      winRate: Math.min(99, Math.max(88, computedWinRate)),
      wins,
      losses,
      total
    };
  }, [selectedServer, selectedGameType, selectedGameMode, selectedMarket, history, prediction]);

  // Selection handlers
  const handleSelectGame = (type: GameType, mode: GameMode) => {
    setSelectedGameType(type);
    setSelectedGameMode(mode);
    setSelectedMarket(null);
    setSelectedServer(null);
  };

  const handleSelectMarket = (market: MarketType) => {
    setSelectedMarket(market);
    setSelectedServer(null);
  };

  const handleSelectServer = (server: ServerItem) => {
    setSelectedServer(server);
  };

  const handleUnlockVIPSuccess = () => {
    setIsVIPUnlocked(true);
  };

  // Back navigation
  const handleBackToLobby = () => {
    setSelectedGameType(null);
    setSelectedGameMode(null);
    setSelectedMarket(null);
    setSelectedServer(null);
  };

  const handleBackToMarket = () => {
    setSelectedMarket(null);
    setSelectedServer(null);
  };

  const handleBackToServer = () => {
    setSelectedServer(null);
  };

  return (
    <div className="min-h-screen bg-[#05080e] text-slate-100 flex justify-center p-3 sm:p-5 font-sans selection:bg-cyan-500 selection:text-black">
      {/* Background Aurora Orbs */}
      <div className="fixed -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full aurora-orb pointer-events-none" />
      <div className="fixed top-1/3 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full aurora-orb pointer-events-none" style={{ animationDelay: '3s' }} />
      <div className="fixed -bottom-40 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full aurora-orb pointer-events-none" style={{ animationDelay: '6s' }} />

      {/* Main Container Constrained to 620px for ideal Mobile / Tablet / Desktop proportions */}
      <main className="w-full max-w-[620px] flex flex-col gap-4 relative z-10">
        {/* Global Header */}
        <Header
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenOwnerModal={() => setIsVIPModalOpen(true)}
        />

        {/* View Routing */}
        <AnimatePresence mode="wait">
          {/* 1. LOBBY PORTAL */}
          {!selectedGameMode && !selectedServer && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* Game Mode Accordions */}
              <GameAccordions
                onSelectGame={handleSelectGame}
                timers={timers}
              />

              {/* VIP Pro Traders Promo Banner */}
              <ProTradersCard
                onUnlockVIP={() => {
                  setSelectedGameType('WINGO');
                  setSelectedGameMode('30S');
                  setSelectedMarket('BIG_SMALL');
                  if (!isVIPUnlocked) {
                    setIsVIPModalOpen(true);
                  }
                }}
              />

              {/* Leaderboard Section */}
              <Leaderboard
                selectedGameType={selectedGameType}
                selectedGameMode={selectedGameMode}
                selectedMarket={selectedMarket}
                apiDrawHistory={history}
                isProTradersMode={isVIPUnlocked}
              />
            </motion.div>
          )}

          {/* 2. MARKET SELECT VIEW (Big/Small vs Red/Green) */}
          {selectedGameMode && !selectedMarket && !selectedServer && (
            <motion.div
              key="market_select"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <MarketSelectView
                gameType={selectedGameType || 'WINGO'}
                gameMode={selectedGameMode}
                onSelectMarket={handleSelectMarket}
                onBack={handleBackToLobby}
              />
            </motion.div>
          )}

          {/* 3. SERVER SELECT VIEW */}
          {selectedGameMode && selectedMarket && !selectedServer && (
            <motion.div
              key="server_select"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <ServerSelectView
                gameType={selectedGameType || 'WINGO'}
                gameMode={selectedGameMode}
                market={selectedMarket}
                isVIPUnlocked={isVIPUnlocked}
                onSelectServer={handleSelectServer}
                onBack={handleBackToMarket}
                onOpenVIPModal={() => setIsVIPModalOpen(true)}
              />
            </motion.div>
          )}

          {/* 4. SIGNAL & PREDICTION VIEW */}
          {selectedServer && selectedGameMode && selectedMarket && (
            <motion.div
              key="signal_view"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <SignalView
                server={selectedServer}
                gameType={selectedGameType || 'WINGO'}
                gameMode={selectedGameMode}
                market={selectedMarket}
                currentPeriod={currentPeriod}
                secondsRemaining={secondsRemaining}
                totalSeconds={totalSeconds}
                prediction={prediction}
                history={history}
                stats={stats}
                isAnalyzing={isAnalyzing}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onRefresh={refreshPrediction}
                onBack={handleBackToServer}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* VIP Passcode Modal */}
        <PasscodeModal
          isOpen={isVIPModalOpen}
          onClose={() => setIsVIPModalOpen(false)}
          onSuccessUnlock={handleUnlockVIPSuccess}
          soundEnabled={soundEnabled}
        />
      </main>
    </div>
  );
}

export default App;
