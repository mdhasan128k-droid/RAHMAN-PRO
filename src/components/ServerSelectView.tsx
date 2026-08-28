import React, { useState } from 'react';
import { ArrowLeft, Lock, Unlock, Search, Crown, Sparkles, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { GameMode, GameType, MarketType, ServerItem } from '../types';
import { PUBLIC_SERVERS, VIP_SERVERS } from '../constants';
import { getEffectiveTargetWinRate } from '../utils/predictionEngine';

interface ServerSelectViewProps {
  gameType: GameType;
  gameMode: GameMode;
  market: MarketType;
  isVIPUnlocked: boolean;
  onSelectServer: (server: ServerItem) => void;
  onBack: () => void;
  onOpenVIPModal: () => void;
}

export const ServerSelectView: React.FC<ServerSelectViewProps> = ({
  gameType,
  gameMode,
  market,
  isVIPUnlocked,
  onSelectServer,
  onBack,
  onOpenVIPModal
}) => {
  const [tab, setTab] = useState<'PUBLIC' | 'VIP'>('PUBLIC');
  const [search, setSearch] = useState('');

  const currentList = tab === 'PUBLIC' ? PUBLIC_SERVERS : VIP_SERVERS;
  const filteredServers = currentList.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toString().includes(search)
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-4 text-slate-200"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 transition"
            aria-label="Back to Market Selection"
          >
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <div>
            <h1 className="text-base font-black tracking-tight text-white leading-none font-sans select-none">
              {gameType} {gameMode} · {market === 'BIG_SMALL' ? 'BIG/SMALL' : 'RED/GREEN'}
            </h1>
            <p className="text-[11px] text-slate-500 mt-1 select-none">
              Select Engine Server
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search server..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-32 sm:w-44 bg-slate-950/70 border border-slate-800 text-xs text-slate-200 pl-8 pr-2.5 py-1.5 rounded-xl focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Public vs VIP Server Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950/90 rounded-2xl border border-slate-850">
        <button
          onClick={() => setTab('PUBLIC')}
          className={`py-2.5 rounded-xl text-xs font-black font-sans uppercase tracking-wider flex items-center justify-center gap-2 transition ${
            tab === 'PUBLIC'
              ? 'bg-[#0f1b2b] text-cyan-400 border border-cyan-500/30 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Public ({PUBLIC_SERVERS.length})</span>
          {isVIPUnlocked ? (
            <Unlock className="w-3 h-3 text-emerald-400" />
          ) : (
            <Lock className="w-3 h-3 text-cyan-400" />
          )}
        </button>

        <button
          onClick={() => setTab('VIP')}
          className={`py-2.5 rounded-xl text-xs font-black font-sans uppercase tracking-wider flex items-center justify-center gap-2 transition ${
            tab === 'VIP'
              ? 'bg-[#241708] text-amber-400 border border-amber-500/40 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>VIP Pro ({VIP_SERVERS.length})</span>
          {isVIPUnlocked ? (
            <Unlock className="w-3 h-3 text-emerald-400" />
          ) : (
            <Lock className="w-3 h-3 text-amber-500" />
          )}
        </button>
      </div>

      {/* Lock Alert if not unlocked */}
      {!isVIPUnlocked && (
        <div
          onClick={onOpenVIPModal}
          className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between cursor-pointer hover:bg-amber-500/15 transition shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-400 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-amber-300 font-sans">
                All Servers Locked
              </span>
              <span className="text-[10px] text-amber-400/80">
                Click here to enter VIP passcode to unlock all servers & signals
              </span>
            </div>
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            Unlock
          </span>
        </div>
      )}

      {/* Servers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
        {filteredServers.map((server) => {
          const isVip = tab === 'VIP';
          const winRate = getEffectiveTargetWinRate(server.id, gameType, gameMode, isVip);
          const isLocked = !isVIPUnlocked;

          return (
            <div
              key={`${server.id}-${server.name}`}
              onClick={() => {
                if (isLocked) {
                  onOpenVIPModal();
                } else {
                  onSelectServer({ ...server, isVIP: isVip });
                }
              }}
              className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between group shadow-sm ${
                isLocked
                  ? 'bg-slate-950/40 border-slate-800/60 opacity-85 hover:border-amber-500/30'
                  : isVip
                  ? 'bg-[#0e0c06] border-amber-500/20 hover:border-amber-500/50 hover:bg-[#161208]'
                  : 'bg-[#090e16] border-slate-800/80 hover:border-cyan-500/40 hover:bg-[#0c1421]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg border ${
                    server.colorClass || 'bg-slate-900 border-slate-800'
                  }`}
                >
                  {server.emoji}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white font-sans tracking-tight truncate max-w-[140px]">
                      {server.name}
                    </h4>
                    {isVip && (
                      <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400">
                        VIP
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      ID #{server.id}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                      {winRate}% WR
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isLocked ? (
                  <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    <Lock className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/40 transition">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
