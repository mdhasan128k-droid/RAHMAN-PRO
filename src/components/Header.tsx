import React, { useEffect, useState } from 'react';
import { Send, Volume2, VolumeX, Shield, Crown } from 'lucide-react';
import { ASSETS, TELEGRAM_URL } from '../constants';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenOwnerModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ soundEnabled, onToggleSound, onOpenOwnerModal }) => {
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString('en-US', { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full flex flex-col gap-3">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        {/* Telegram channel link */}
        <a
          href={TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/25 hover:border-sky-400/50 text-sky-400 hover:text-sky-300 transition text-xs font-semibold shadow-sm group"
        >
          <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          <span>Telegram</span>
        </a>

        <div className="flex items-center gap-2">
          {/* Owner Developer Modal Button */}
          <button
            onClick={onOpenOwnerModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 hover:border-amber-400/50 text-amber-400 hover:text-amber-300 transition text-xs font-bold shadow-sm"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>RAHMAN VAI</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            aria-label="Toggle Sound"
            className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>
      </div>

      {/* Main Logo & Title Hero */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-[#0d1522] via-[#09101a] to-[#0d1522] border border-slate-800/80 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-2xl border border-cyan-500/30 bg-slate-950 overflow-hidden shadow-[0_0_15px_rgba(0,255,204,0.15)] shrink-0 flex items-center justify-center">
            <img
              src={ASSETS.LOGO}
              alt="Rahman Vai Logo"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black tracking-tight text-white font-sans leading-none">
                RAHMAN VAI
              </h1>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-black bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>
            <p className="text-[11px] font-mono font-bold tracking-wider text-cyan-400/90 mt-1">
              PRO V1 PREDICTOR
            </p>
          </div>
        </div>

        {/* Live Clock & Shield badge */}
        <div className="flex flex-col items-end text-right">
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-950/60 px-2 py-0.5 rounded-lg border border-slate-800/60">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span>{timeString || '00:00:00'}</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] font-mono text-slate-500 mt-1">
            <Shield className="w-3 h-3 text-emerald-400/70" />
            <span>v3.8 SHA-256</span>
          </div>
        </div>
      </div>

      {/* Live Database Stream Nominal Banner */}
      <div className="w-full py-1 px-3 rounded-lg bg-emerald-500/[0.04] border border-emerald-500/15 flex items-center justify-center text-[10px] font-mono font-bold text-emerald-400/90 tracking-wider select-none text-center">
        ⚡ AUTOMATIC LIVE DATABASE STREAM NOMINAL ⚡
      </div>
    </header>
  );
};
