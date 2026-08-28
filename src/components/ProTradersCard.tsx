import React from 'react';
import { Crown, Sparkles, ChevronRight, Zap, Shield, Flame, Activity, Star } from 'lucide-react';

interface ProTradersCardProps {
  onUnlockVIP: () => void;
}

export const ProTradersCard: React.FC<ProTradersCardProps> = ({ onUnlockVIP }) => {
  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#171108] via-[#0e0c06] to-[#171108] p-4 flex flex-col gap-3.5 relative overflow-hidden shadow-[0_4px_25px_rgba(245,158,11,0.08)]">
      <div className="absolute right-0 top-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Top Banner Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-13 h-13 rounded-2xl border border-amber-500/40 bg-gradient-to-br from-[#241a0b] to-[#120d05] flex items-center justify-center relative shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <Crown className="w-6 h-6 text-amber-400 fill-amber-400/20 animate-pulse" />
            <div className="absolute -top-1 -right-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h4 className="text-base font-black text-white font-sans leading-none tracking-tight">
                Pro Traders
              </h4>
              <span className="text-[9px] px-2 py-0.5 rounded-full font-black border border-amber-500/50 bg-amber-500/10 text-amber-400 tracking-wider uppercase">
                VIP
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              WinGo 17 Logic · Big/Small + Red/Green
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse" />
              <span className="text-[10px] text-[#00e676] font-bold">
                Premium Access
              </span>
            </div>
          </div>
        </div>

        <div className="p-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.15)]">
          <Sparkles className="w-4 h-4 animate-pulse" />
        </div>
      </div>

      <div className="h-[1px] bg-slate-800/40 w-full" />

      {/* Bottom Icons & EXP Button */}
      <div className="flex items-center justify-between select-none">
        <div className="flex items-center gap-1.5">
          <div
            className="w-7 h-7 rounded-full bg-slate-950/90 border border-slate-800/50 text-amber-500/80 flex items-center justify-center"
            style={{ boxShadow: '0 0 6px rgba(245,158,11,0.06)' }}
          >
            <Zap className="w-4 h-4" />
          </div>
          <div
            className="w-7 h-7 rounded-full bg-slate-950/90 border border-slate-800/50 text-amber-500/80 flex items-center justify-center"
            style={{ boxShadow: '0 0 6px rgba(245,158,11,0.06)' }}
          >
            <Shield className="w-4 h-4" />
          </div>
          <div
            className="w-7 h-7 rounded-full bg-slate-950/90 border border-slate-800/50 text-amber-500/80 flex items-center justify-center"
            style={{ boxShadow: '0 0 6px rgba(245,158,11,0.06)' }}
          >
            <Crown className="w-4 h-4" />
          </div>
          <div
            className="w-7 h-7 rounded-full bg-slate-950/90 border border-slate-800/50 text-amber-500/80 flex items-center justify-center"
            style={{ boxShadow: '0 0 6px rgba(245,158,11,0.06)' }}
          >
            <Flame className="w-4 h-4" />
          </div>
          <div
            className="w-7 h-7 rounded-full bg-slate-950/90 border border-slate-800/50 text-amber-500/80 flex items-center justify-center"
            style={{ boxShadow: '0 0 6px rgba(245,158,11,0.06)' }}
          >
            <Activity className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-sans font-bold text-slate-400 ml-1">
            +15
          </span>
        </div>

        <button
          onClick={onUnlockVIP}
          className="px-4 py-1.5 text-[11px] font-black tracking-wider uppercase rounded-xl border border-amber-500/30 hover:border-amber-400 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 transition duration-200 shadow-md flex items-center gap-1 cursor-pointer"
        >
          <span>EXP</span>
          <ChevronRight className="w-3 h-3 text-amber-400/80" />
        </button>
      </div>
    </div>
  );
};
