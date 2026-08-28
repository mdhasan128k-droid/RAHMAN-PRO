import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { GameMode, GameType, MarketType } from '../types';

interface MarketSelectViewProps {
  gameType: GameType;
  gameMode: GameMode;
  onSelectMarket: (market: MarketType) => void;
  onBack: () => void;
}

export const MarketSelectView: React.FC<MarketSelectViewProps> = ({
  gameType,
  gameMode,
  onSelectMarket,
  onBack
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-4 text-slate-200"
    >
      {/* Top bar with back button */}
      <div className="flex items-center gap-3 border-b border-slate-900 pb-3">
        <button
          onClick={onBack}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 transition"
          aria-label="Back to Lobby"
        >
          <ArrowLeft className="w-5 h-5 text-slate-300" />
        </button>
        <div>
          <h1 className="text-base font-black tracking-tight text-white leading-none font-sans select-none">
            {gameType} {gameMode}
          </h1>
          <p className="text-[11px] text-slate-500 mt-1 select-none">
            Choose prediction market type
          </p>
        </div>
      </div>

      {/* Choice 1: BIG - SMALL */}
      <div className="flex flex-col gap-3.5 mt-2">
        <div
          onClick={() => onSelectMarket('BIG_SMALL')}
          className="w-full rounded-2xl border border-[#00ffcc]/15 bg-[#090e16]/90 hover:border-[#00ffcc]/50 hover:bg-[#0c1421] p-5 flex items-center justify-between cursor-pointer group transition-all duration-300 shadow-[0_4px_25px_rgba(0,255,204,0.05)] relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-[#00ffcc]/10 to-transparent rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center gap-4">
            {/* BIG - SMALL Graphic Orb */}
            <div className="w-14 h-14 rounded-full border border-[#00ffcc]/35 bg-gradient-to-b from-[#111e30] to-[#05090f] flex items-center justify-center shrink-0 relative overflow-hidden shadow-[0_0_15px_rgba(0,255,204,0.2)] ring-2 ring-slate-950/40 select-none">
              <div className="absolute inset-0 bg-[radial-gradient(#00ffcc_1.2px,transparent_1.2px)] [background-size:6px_6px] opacity-25" />
              <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-[#00ffcc]/15 to-transparent blur-[1px]" />
              <div className="relative flex flex-col items-center justify-center leading-none">
                <span className="text-[13px] font-black tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  B<span className="text-[#00ffcc] text-[11px] font-bold">I</span>G
                </span>
                <div className="h-[1.5px] w-8 bg-gradient-to-r from-transparent via-[#00ffcc]/80 to-transparent my-1" />
                <span className="text-[8px] font-extrabold tracking-[0.18em] text-[#00ffcc] font-sans drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] pl-[2px]">
                  SMALL
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h4 className="text-md font-black text-white font-sans tracking-tight">
                  BIG - SMALL
                </h4>
                <span className="text-[8px] tracking-wider px-1.5 py-0.5 bg-[#00ffcc]/10 border border-[#00ffcc]/30 text-[#00ffcc] rounded font-black uppercase shadow-[0_0_8px_rgba(0,255,204,0.1)]">
                  ONLINE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-medium select-none">
                Deterministic Big & Small logic analyzer
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full border border-slate-800/80 bg-slate-950 flex items-center justify-center text-slate-300 group-hover:bg-[#00ffcc]/10 group-hover:border-[#00ffcc]/30 group-hover:text-[#00ffcc] transition-all duration-200">
            <ChevronRight className="w-5 h-5" />
          </div>
        </div>

        {/* Choice 2: RED - GREEN */}
        <div
          onClick={() => onSelectMarket('RED_GREEN')}
          className="w-full rounded-2xl border border-rose-500/10 bg-[#090e16]/90 hover:border-emerald-500/40 hover:bg-[#0c1421] p-5 flex items-center justify-between cursor-pointer group transition-all duration-300 shadow-[0_4px_25px_rgba(16,185,129,0.03)] relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center gap-4">
            {/* RED - GREEN Graphic Orb */}
            <div className="w-14 h-14 rounded-full border border-rose-500/30 bg-gradient-to-b from-[#1a1116] via-[#090d11] to-[#101c15] flex items-center justify-center shrink-0 relative overflow-hidden shadow-[0_0_15px_rgba(244,63,94,0.12)] ring-2 ring-slate-950/40 select-none">
              <div className="absolute top-0 bottom-0 left-1/2 w-[2px] bg-gradient-to-b from-rose-500/80 via-indigo-500/30 to-emerald-500/80 rotate-[30deg] transform origin-center" />
              <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full bg-rose-500/20 blur-md" />
              <div className="absolute -right-3 -bottom-3 w-8 h-8 rounded-full bg-emerald-500/20 blur-md" />
              <div className="relative w-full h-full flex leading-none font-sans">
                <div className="w-1/2 h-full flex items-center justify-end pr-1.5">
                  <span className="text-[11px] text-rose-400 font-extrabold drop-shadow-[0_1px_4px_rgba(244,63,94,0.6)]">
                    RED
                  </span>
                </div>
                <div className="w-1/2 h-full flex items-center justify-start pl-1.5">
                  <span className="text-[11px] text-emerald-400 font-extrabold drop-shadow-[0_1px_4px_rgba(16,185,129,0.6)]">
                    GRN
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h4 className="text-md font-black text-white font-sans tracking-tight">
                  RED - GREEN
                </h4>
                <span className="text-[8px] tracking-wider px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded font-black uppercase shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                  ONLINE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-medium select-none">
                Color signal pattern algorithm builder
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full border border-slate-800/80 bg-slate-950 flex items-center justify-center text-slate-300 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 group-hover:text-emerald-400 transition-all duration-200">
            <ChevronRight className="w-5 h-5" />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
