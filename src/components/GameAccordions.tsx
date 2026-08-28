import React, { useState } from 'react';
import { ChevronDown, Zap, Clock, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ASSETS } from '../constants';
import { GameMode, GameType } from '../types';

interface GameAccordionsProps {
  onSelectGame: (type: GameType, mode: GameMode) => void;
  timers: {
    wingo30s: number;
    oneMin: number;
    threeMin: number;
    fiveMin: number;
    tenMin: number;
  };
}

export const GameAccordions: React.FC<GameAccordionsProps> = ({ onSelectGame, timers }) => {
  const [wingoOpen, setWingoOpen] = useState(true);
  const [k3Open, setK3Open] = useState(false);
  const [fiveDOpen, setFiveDOpen] = useState(false);
  const [trxOpen, setTrxOpen] = useState(false);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {/* 1. WINGO */}
      <div className="rounded-2xl border border-emerald-500/15 bg-[#090e16] hover:bg-[#0c1420] transition-colors p-3.5 flex flex-col gap-3">
        <div
          onClick={() => setWingoOpen(!wingoOpen)}
          className="flex items-center justify-between select-none cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full border border-slate-700/40 bg-slate-950 overflow-hidden relative shadow-lg">
              <img
                src={ASSETS.WINGO}
                alt="Wingo Game Orb"
                className="w-full h-full object-cover scale-105"
              />
              <span
                className="absolute bottom-0 right-0 w-5 h-5 bg-[#00e676] text-[10px] font-bold text-slate-950 rounded-full flex items-center justify-center border-2 border-[#090e16]"
                style={{ boxShadow: '0 0 6px #00e676' }}
              >
                4
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-sans tracking-tight text-white leading-none">
                  WINGO
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded font-black bg-[#00e676]/15 border border-[#00e676]/30 text-[#00e676] uppercase tracking-wider">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                WinGo 17 Logic · Big/Small + Red/Green
              </p>
              <span className="text-[10px] text-[#00e676] font-sans font-bold flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00e676]/80 animate-pulse" />
                Live Now
              </span>
            </div>
          </div>

          <div className="p-1 rounded-full hover:bg-slate-800/45 transition">
            <ChevronDown
              className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${wingoOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </div>

        <AnimatePresence>
          {wingoOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-850"
            >
              {/* Wingo 30 Sec */}
              <div
                onClick={() => onSelectGame('WINGO', '30S')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-[#00e676]/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-[#00e676]/10 text-[#00e676] border border-[#00e676]/20">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-[#00e676] bg-[#00e676]/10 border border-[#00e676]/25 px-1.5 py-0.5 rounded">
                    30S
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    Wingo 30 Sec
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-[#00e676] font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-[#00e676] animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.wingo30s)}</span>
                  </div>
                </div>
              </div>

              {/* Wingo 1 Min */}
              <div
                onClick={() => onSelectGame('WINGO', '1M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-teal-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-teal-500/10 text-teal-400 border border-teal-500/20">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-teal-400 bg-teal-500/10 border border-teal-500/25 px-1.5 py-0.5 rounded">
                    1M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    Wingo 1 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-teal-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-teal-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.oneMin)}</span>
                  </div>
                </div>
              </div>

              {/* Wingo 3 Min */}
              <div
                onClick={() => onSelectGame('WINGO', '3M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-indigo-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Flame className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 px-1.5 py-0.5 rounded">
                    3M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    Wingo 3 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-indigo-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-indigo-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.threeMin)}</span>
                  </div>
                </div>
              </div>

              {/* Wingo 5 Min */}
              <div
                onClick={() => onSelectGame('WINGO', '5M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-[#ff3b6b]/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <Clock className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-rose-400 bg-rose-500/10 border border-rose-500/25 px-1.5 py-0.5 rounded">
                    5M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    Wingo 5 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-rose-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-rose-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.fiveMin)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. K3 */}
      <div className="rounded-2xl border border-amber-500/15 bg-[#090e16] hover:bg-[#0c1420] transition-colors p-3.5 flex flex-col gap-3">
        <div
          onClick={() => setK3Open(!k3Open)}
          className="flex items-center justify-between select-none cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full border border-slate-700/40 bg-slate-950 overflow-hidden relative shadow-lg">
              <img
                src={ASSETS.K3}
                alt="K3 Game Orb"
                className="w-full h-full object-cover scale-105"
              />
              <span
                className="absolute bottom-0 right-0 w-5 h-5 bg-amber-500 text-[10px] font-bold text-slate-950 rounded-full flex items-center justify-center border-2 border-[#090e16]"
                style={{ boxShadow: '0 0 6px #f59e0b' }}
              >
                4
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-sans tracking-tight text-white leading-none">
                  K3
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded font-black bg-amber-500/15 border border-amber-500/30 text-amber-500 uppercase tracking-wider">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Dice prediction · Odd/Even · Big/Small
              </p>
              <span className="text-[10px] text-amber-500 font-sans font-bold flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-pulse" />
                Live Now
              </span>
            </div>
          </div>

          <div className="p-1 rounded-full hover:bg-slate-800/45 transition">
            <ChevronDown
              className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${k3Open ? 'rotate-180' : ''}`}
            />
          </div>
        </div>

        <AnimatePresence>
          {k3Open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-850"
            >
              <div
                onClick={() => onSelectGame('K3', '1M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-amber-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded">
                    1M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    K3 1 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-amber-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.oneMin)}</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => onSelectGame('K3', '3M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-amber-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Flame className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded">
                    3M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    K3 3 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-amber-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.threeMin)}</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => onSelectGame('K3', '5M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-amber-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded">
                    5M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    K3 5 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-amber-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.fiveMin)}</span>
                  </div>
                </div>
              </div>

              <div
                onClick={() => onSelectGame('K3', '10M')}
                className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-amber-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[8px] font-bold font-mono text-amber-400 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded">
                    10M
                  </span>
                </div>
                <div className="mt-3">
                  <span className="text-xs font-bold text-white font-sans leading-tight block">
                    K3 10 Min
                  </span>
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                    <span className="text-amber-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping inline-block" />
                      LIVE
                    </span>
                    <span>{formatTimer(timers.tenMin)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. 5D */}
      <div className="rounded-2xl border border-purple-500/15 bg-[#090e16] hover:bg-[#0c1420] transition-colors p-3.5 flex flex-col gap-3">
        <div
          onClick={() => setFiveDOpen(!fiveDOpen)}
          className="flex items-center justify-between select-none cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full border border-slate-700/40 bg-slate-950 overflow-hidden relative shadow-lg">
              <img
                src={ASSETS.FIVE_D}
                alt="5D Game Orb"
                className="w-full h-full object-cover scale-105"
              />
              <span
                className="absolute bottom-0 right-0 w-5 h-5 bg-purple-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center border-2 border-[#090e16]"
                style={{ boxShadow: '0 0 6px #a855f7' }}
              >
                4
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-sans tracking-tight text-white leading-none">
                  5D
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded font-black bg-purple-500/15 border border-purple-500/30 text-purple-400 uppercase tracking-wider">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                5D Lotteries · 5-Digit Matrix · Big/Small
              </p>
              <span className="text-[10px] text-purple-400 font-sans font-bold flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400/80 animate-pulse" />
                Live Now
              </span>
            </div>
          </div>

          <div className="p-1 rounded-full hover:bg-slate-800/45 transition">
            <ChevronDown
              className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${fiveDOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </div>

        <AnimatePresence>
          {fiveDOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-850"
            >
              {['1M', '3M', '5M', '10M'].map((mode) => (
                <div
                  key={mode}
                  onClick={() => onSelectGame('5D', mode as GameMode)}
                  className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-purple-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-bold font-mono text-purple-400 bg-purple-500/10 border border-purple-500/25 px-1.5 py-0.5 rounded">
                      {mode}
                    </span>
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-bold text-white font-sans leading-tight block">
                      5D {mode === '1M' ? '1 Min' : mode === '3M' ? '3 Min' : mode === '5M' ? '5 Min' : '10 Min'}
                    </span>
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                      <span className="text-purple-400 font-black flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-purple-400 animate-ping inline-block" />
                        LIVE
                      </span>
                      <span>
                        {formatTimer(
                          mode === '1M' ? timers.oneMin : mode === '3M' ? timers.threeMin : mode === '5M' ? timers.fiveMin : timers.tenMin
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. TRX WINGO */}
      <div className="rounded-2xl border border-cyan-500/15 bg-[#090e16] hover:bg-[#0c1420] transition-colors p-3.5 flex flex-col gap-3">
        <div
          onClick={() => setTrxOpen(!trxOpen)}
          className="flex items-center justify-between select-none cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full border border-slate-700/40 bg-slate-950 overflow-hidden relative shadow-lg">
              <img
                src={ASSETS.TRX}
                alt="TRX Game Orb"
                className="w-full h-full object-cover scale-105"
              />
              <span
                className="absolute bottom-0 right-0 w-5 h-5 bg-[#00f6ff] text-[10px] font-bold text-slate-950 rounded-full flex items-center justify-center border-2 border-[#090e16]"
                style={{ boxShadow: '0 0 6px #00f6ff' }}
              >
                4
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black font-sans tracking-tight text-white leading-none">
                  TRX WINGO
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded font-black bg-[#00f6ff]/15 border border-[#00f6ff]/30 text-[#00f6ff] uppercase tracking-wider">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                TRX Wingo • Big/Small • Red/Green
              </p>
              <span className="text-[10px] text-[#00f6ff] font-sans font-bold flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00f6ff]/80 animate-pulse" />
                Live Now
              </span>
            </div>
          </div>

          <div className="p-1 rounded-full hover:bg-slate-800/45 transition">
            <ChevronDown
              className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${trxOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </div>

        <AnimatePresence>
          {trxOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-850"
            >
              {['1M', '3M', '5M', '10M'].map((mode) => (
                <div
                  key={mode}
                  onClick={() => onSelectGame('TRX', mode as GameMode)}
                  className="bg-slate-950/85 hover:bg-[#0c1420] border border-slate-800/80 hover:border-cyan-500/50 p-3 rounded-xl cursor-pointer transition flex flex-col justify-between relative overflow-hidden group shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-1 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      <Zap className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] font-bold font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/25 px-1.5 py-0.5 rounded">
                      {mode}
                    </span>
                  </div>
                  <div className="mt-3">
                    <span className="text-xs font-bold text-white font-sans leading-tight block">
                      TRX {mode === '1M' ? '1 Min' : mode === '3M' ? '3 Min' : mode === '5M' ? '5 Min' : '10 Min'}
                    </span>
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1.5">
                      <span className="text-cyan-400 font-black flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-cyan-400 animate-ping inline-block" />
                        LIVE
                      </span>
                      <span>
                        {formatTimer(
                          mode === '1M' ? timers.oneMin : mode === '3M' ? timers.threeMin : mode === '5M' ? timers.fiveMin : timers.tenMin
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
