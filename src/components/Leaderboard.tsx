import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, Crown, Flame } from 'lucide-react';
import { DrawItem, GameMode, GameType, MarketType, LeaderboardGroup } from '../types';
import { LEADERBOARD_PUBLIC_SERVERS, LEADERBOARD_VIP_SERVERS } from '../constants';
import { decrementPeriodId, generateDeterministicDraw, generatePrediction, generateSyntheticHistory, getEffectiveTargetWinRate } from '../utils/predictionEngine';
import { predictionStorage } from '../utils/predictionStorage';

interface LeaderboardProps {
  selectedGameType?: GameType | null;
  selectedGameMode?: GameMode | null;
  selectedMarket?: MarketType | null;
  apiDrawHistory: DrawItem[];
  isProTradersMode?: boolean;
}

function calculateLeaderboardGroup(
  title: string,
  tag: string,
  tagColor: string,
  gameType: GameType,
  gameMode: GameMode,
  selectedGameType: GameType | null | undefined,
  selectedGameMode: GameMode | null | undefined,
  selectedMarket: MarketType | null | undefined,
  apiDrawHistory: DrawItem[],
  serversList: typeof LEADERBOARD_PUBLIC_SERVERS
): LeaderboardGroup {
  let history: DrawItem[] = [];
  if (apiDrawHistory && apiDrawHistory.length > 0 && selectedGameType === gameType && selectedGameMode === gameMode) {
    history = apiDrawHistory.slice(0, 10).map((z) => ({
      period: z.period,
      number: z.number,
      recommendation: z.recommendation,
      color: z.color
    }));
    if (history.length < 10) {
      let lastPeriod = history[history.length - 1].period;
      const need = 10 - history.length;
      for (let i = 0; i < need; i++) {
        const nextP = decrementPeriodId(lastPeriod);
        if (nextP) {
          const draw = generateDeterministicDraw(nextP);
          history.push({
            period: nextP,
            number: draw.number,
            recommendation: draw.recommendation,
            color: draw.color
          });
          lastPeriod = nextP;
        } else break;
      }
    }
  } else {
    history = generateSyntheticHistory(gameType, gameMode, 10);
  }

  const market = selectedMarket || 'BIG_SMALL';
  const seedNum = (history.length > 0 && parseInt(history[0].period.slice(-4))) || 0;

  const serverStats = serversList.map((srv) => {
    const baseWinRate = getEffectiveTargetWinRate(srv.id, gameType, gameMode, srv.isVIP);
    const key = `${srv.id}-${gameType}-${gameMode}-${seedNum}`;
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 17 + key.charCodeAt(i)) % 997;
    }
    const delta = (hash % 3) - 1;
    let computedWinRate = baseWinRate + delta;
    if (computedWinRate > 99) computedWinRate = 99;
    if (computedWinRate < 90) computedWinRate = 90;

    let wins = 0;
    let losses = 0;
    history.forEach((h) => {
      const actual: DrawItem = {
        period: h.period,
        number: h.number,
        recommendation: h.recommendation,
        color: h.color
      };
      const pred = generatePrediction(srv, h.period, gameMode, market, gameType, actual, true);
      if (predictionStorage.checkWin(pred, h, market)) {
        wins++;
      } else {
        losses++;
      }
    });

    if (history.length === 0) {
      wins = Math.round(computedWinRate / 10);
      losses = 10 - wins;
    }

    const maxStreak = Math.round(computedWinRate / 10 + 2 + (srv.id % 3));

    return {
      id: srv.id,
      name: srv.name,
      emoji: srv.emoji,
      isVIP: srv.isVIP,
      wins,
      losses,
      maxStreak,
      winRate: computedWinRate
    };
  });

  serverStats.sort((a, b) => {
    if (b.winRate !== a.winRate) return b.winRate - a.winRate;
    if (b.maxStreak !== a.maxStreak) return b.maxStreak - a.maxStreak;
    const hashA = (a.id * 7 + seedNum) % 13;
    const hashB = (b.id * 7 + seedNum) % 13;
    return hashB - hashA;
  });

  const podium = serverStats.slice(0, 3).map((item, idx) => {
    const rank = idx + 1;
    let crownColor = 'text-amber-700';
    let badgeBg = 'bg-amber-700/10 border border-amber-700/10';
    if (rank === 1) {
      crownColor = 'text-amber-400';
      badgeBg = 'bg-amber-500/10 border border-amber-500/20';
    } else if (rank === 2) {
      crownColor = 'text-slate-300';
      badgeBg = 'bg-slate-500/10 border border-slate-500/10';
    }
    return {
      rank,
      name: item.name,
      emoji: item.emoji,
      isVIP: item.isVIP,
      wins: item.wins,
      losses: item.losses,
      maxStreak: item.maxStreak,
      winRate: item.winRate,
      crownColor,
      badgeBg
    };
  });

  const streakHolder = [...serverStats].sort((a, b) => b.maxStreak - a.maxStreak)[0] || serverStats[0];

  return {
    title,
    tag,
    tagColor,
    items: podium,
    streakHolder: {
      name: streakHolder.name,
      emoji: streakHolder.emoji,
      wins: streakHolder.maxStreak
    }
  };
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  selectedGameType,
  selectedGameMode,
  selectedMarket,
  apiDrawHistory,
  isProTradersMode = false
}) => {
  const [activeTab, setActiveTab] = useState<GameType>('WINGO');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (selectedGameType) {
      setActiveTab(selectedGameType);
    }
  }, [selectedGameType]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const serversList = useMemo(() => {
    if (isProTradersMode) {
      return LEADERBOARD_VIP_SERVERS.map((srv) => {
        let wr = srv.initialWinRate + 2;
        if (wr > 99) wr = 99;
        return {
          ...srv,
          name: srv.name.endsWith('VIP') ? srv.name : `${srv.name} VIP`,
          initialWinRate: wr,
          isVIP: true
        };
      });
    }
    return LEADERBOARD_PUBLIC_SERVERS.map((srv) => ({ ...srv, isVIP: false }));
  }, [isProTradersMode]);

  const leaderboardData = useMemo<LeaderboardGroup[]>(() => {
    if (activeTab === 'WINGO') {
      return [
        calculateLeaderboardGroup('Wingo 30 Second', '30S', 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25', 'WINGO', '30S', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('Wingo 1 Minute', '1M', 'bg-blue-500/10 text-blue-400 border border-blue-500/25', 'WINGO', '1M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('Wingo 3 Minute', '3M', 'bg-violet-500/10 text-violet-400 border border-violet-500/25', 'WINGO', '3M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('Wingo 5 Minute', '5M', 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25', 'WINGO', '5M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList)
      ];
    } else if (activeTab === 'K3') {
      return [
        calculateLeaderboardGroup('K3 1 Minute', '1M', 'bg-blue-500/10 text-blue-400 border border-blue-500/25', 'K3', '1M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('K3 3 Minute', '3M', 'bg-violet-500/10 text-violet-400 border border-violet-500/25', 'K3', '3M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('K3 5 Minute', '5M', 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25', 'K3', '5M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('K3 10 Minute', '10M', 'bg-rose-500/10 text-rose-450 border border-rose-500/25', 'K3', '10M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList)
      ];
    } else if (activeTab === '5D') {
      return [
        calculateLeaderboardGroup('5D 1 Minute', '1M', 'bg-blue-500/10 text-blue-400 border border-blue-500/25', '5D', '1M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('5D 3 Minute', '3M', 'bg-violet-500/10 text-violet-400 border border-violet-500/25', '5D', '3M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('5D 5 Minute', '5M', 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25', '5D', '5M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList),
        calculateLeaderboardGroup('5D 10 Minute', '10M', 'bg-rose-500/10 text-rose-450 border border-rose-500/25', '5D', '10M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList)
      ];
    } else {
      return [
        calculateLeaderboardGroup('TRX 1 Minute', '1M', 'bg-blue-500/10 text-blue-400 border border-[#00f6ff]/20', 'TRX', '1M', selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList)
      ];
    }
  }, [activeTab, tick, selectedGameType, selectedGameMode, selectedMarket, apiDrawHistory, serversList]);

  return (
    <div id="vortex-leaderboard-section" className="w-full flex flex-col gap-4 mt-2">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-1 select-none">
        <div className="p-2 rounded-full bg-amber-500/15 border border-amber-500/20 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.15)]">
          <Trophy className="w-4 h-4 animate-pulse" />
        </div>
        <h2 className="text-sm font-black font-sans uppercase tracking-[0.16em] text-[#e2e8f0]">
          LEADERBOARD
        </h2>
        <div className="h-[1px] bg-slate-800 flex-1 ml-2" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-850">
        {(['WINGO', 'K3', '5D', 'TRX'] as GameType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-1.5 text-[11px] font-bold font-sans rounded-lg transition text-center ${
              activeTab === tab
                ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {leaderboardData.map((group, gIdx) => (
          <div
            key={`${group.title}-${gIdx}`}
            className="p-3.5 rounded-2xl bg-[#090e16] border border-slate-800/80 flex flex-col gap-3"
          >
            {/* Header row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white font-sans">
                  {group.title}
                </span>
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${group.tagColor}`}>
                  {group.tag}
                </span>
              </div>

              {/* Streak holder */}
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                <Flame className="w-3 h-3 text-amber-400" />
                <span className="truncate max-w-[100px]">{group.streakHolder.name}</span>
                <span className="font-bold">({group.streakHolder.wins}W)</span>
              </div>
            </div>

            {/* Rank items */}
            <div className="flex flex-col gap-1.5">
              {group.items.map((item) => (
                <div
                  key={item.rank}
                  className={`flex items-center justify-between p-2 rounded-xl border transition ${
                    item.rank === 1
                      ? 'bg-amber-500/[0.04] border-amber-500/20'
                      : item.rank === 2
                      ? 'bg-slate-500/[0.03] border-slate-500/15'
                      : 'bg-slate-950/40 border-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-5">
                      <Crown className={`w-4 h-4 ${item.crownColor}`} />
                    </div>
                    <span className="text-sm">{item.emoji}</span>
                    <span className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">
                      {item.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="text-[10px] text-slate-400">
                      {item.wins}W / {item.losses}L
                    </span>
                    <span
                      className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded ${
                        item.rank === 1 ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300'
                      }`}
                    >
                      {item.winRate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
