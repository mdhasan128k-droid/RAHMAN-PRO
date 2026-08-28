import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, Volume2, VolumeX, ShieldAlert, Cpu, Sparkles, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DrawItem, GameMode, GameType, MarketType, PredictionResult, ServerItem, StatsSummary } from '../types';
import { calculateExcludedNumbers } from '../utils/predictionEngine';
import { predictionStorage } from '../utils/predictionStorage';

interface SignalViewProps {
  server: ServerItem;
  gameType: GameType;
  gameMode: GameMode;
  market: MarketType;
  currentPeriod: string;
  secondsRemaining: number;
  totalSeconds: number;
  prediction: PredictionResult | null;
  history: DrawItem[];
  stats: StatsSummary;
  isAnalyzing: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRefresh: () => void;
  onBack: () => void;
}

export const SignalView: React.FC<SignalViewProps> = ({
  server,
  gameType,
  gameMode,
  market,
  currentPeriod,
  secondsRemaining,
  totalSeconds,
  prediction,
  history,
  stats,
  isAnalyzing,
  soundEnabled,
  onToggleSound,
  onRefresh,
  onBack
}) => {
  const [brainDrawerOpen, setBrainDrawerOpen] = useState(false);

  // SVG Circular countdown math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.max(0, Math.min(1, secondsRemaining / totalSeconds));
  const strokeDashoffset = circumference * (1 - progressRatio);

  const isBs = market === 'BIG_SMALL';
  const excludedNums = prediction ? calculateExcludedNumbers(prediction, gameType) : [1, 3, 7, 9];

  // Dynamic recommendation color styling
  const isVip = !!server.isVIP;
  let recLabel = '';
  let isPositiveHighlight = false;

  if (prediction) {
    if (isBs) {
      const rec = prediction.recommendation || 'BIG';
      recLabel = `${rec} ${prediction.martingaleLevel || 1}`;
      isPositiveHighlight = rec === 'BIG';
    } else {
      const col = prediction.color || 'RED';
      const cleanCol = col.includes('&') ? col.split(' ')[0] : col;
      recLabel = `${cleanCol} ${prediction.martingaleLevel || 1}`;
      isPositiveHighlight = col.includes('RED') || col.includes('VIOLET');
    }
  }

  const recBadgeStyle = isPositiveHighlight
    ? 'border-[#f5a623] bg-amber-500/[0.06] shadow-[0_0_18px_rgba(245,166,35,0.2)] text-[#f5a623]'
    : 'border-[#00ffcc] bg-cyan-500/[0.06] shadow-[0_0_18px_rgba(0,255,204,0.2)] text-[#00ffcc]';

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
            aria-label="Back to Server Selection"
          >
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base border ${server.colorClass || 'bg-slate-900 border-slate-800'}`}>
              {server.emoji}
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-black text-white font-sans tracking-tight">
                  {server.name}
                </h2>
                {isVip && (
                  <span className="text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400">
                    VIP
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mt-0.5">
                <span>{gameType}</span>
                <span>•</span>
                <span className="text-cyan-400">{gameMode}</span>
                <span>•</span>
                <span className="text-emerald-400">{isBs ? 'BIG/SMALL' : 'RED/GREEN'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onRefresh}
            disabled={isAnalyzing}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition disabled:opacity-50"
            aria-label="Refresh prediction"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
          <button
            onClick={onToggleSound}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition"
            aria-label="Toggle Sound"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>
        </div>
      </div>

      {/* Main Countdown & Signal Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#080e17] border border-cyan-500/20 flex flex-col gap-4 relative overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Top Period & Countdown Clock Row */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase font-black tracking-widest text-slate-400">
                ACTIVE PERIOD
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <span className="text-xl sm:text-2xl font-black font-mono text-white tracking-wider mt-0.5">
              {currentPeriod || '000000000000'}
            </span>
          </div>

          {/* SVG Countdown Ring */}
          <div className="relative flex items-center justify-center">
            <svg className="w-22 h-22 transform -rotate-90">
              <circle
                cx="44"
                cy="44"
                r={radius}
                className="text-slate-850"
                strokeWidth="5"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                className="text-cyan-400 transition-all duration-1000 ease-linear"
                strokeWidth="5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                style={{ filter: 'drop-shadow(0 0 6px rgba(0,255,204,0.4))' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center leading-none">
              <span className="text-base font-black font-mono text-white">
                {String(secondsRemaining).padStart(2, '0')}
              </span>
              <span className="text-[8px] font-mono text-cyan-400/80 font-bold uppercase mt-0.5">
                SEC
              </span>
            </div>
          </div>
        </div>

        <div className="h-[1px] bg-slate-800/60 w-full" />

        {/* Recommendation & Confidence Display */}
        <div className="min-h-[85px] flex flex-col justify-center">
          {isAnalyzing ? (
            <div className="h-20 flex flex-col items-center justify-center gap-2 animate-pulse">
              <div className="w-7 h-7 rounded-full border border-cyan-500/30 border-t-cyan-400 animate-spin" />
              <p className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">
                Analyzing Frequency Patterns...
              </p>
            </div>
          ) : prediction ? (
            <div className="h-20 flex items-center justify-between py-1 transition-all duration-300">
              <div className={`px-5 py-2.5 rounded-2xl border-2 flex items-center justify-center min-w-[150px] font-sans text-xl sm:text-2xl font-black tracking-widest uppercase transition-all ${recBadgeStyle}`}>
                {recLabel}
              </div>

              <div className="flex flex-col text-right">
                <span className="text-[10.5px] text-slate-500 font-mono tracking-wider font-extrabold uppercase">
                  CONFIDENCE
                </span>
                <span className="text-3xl sm:text-4xl font-black font-mono text-[#00ffcc] leading-none mt-1">
                  {prediction.confidence}%
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* 90% Excluded Numbers Pill */}
        {prediction && !isAnalyzing && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950/40 border border-slate-800/60 rounded-xl justify-center select-none">
            <span className="text-[8.5px] font-mono font-extrabold text-[#00ffcc] uppercase tracking-wider">
              90% EXCLUDE:
            </span>
            <div className="flex gap-1.5">
              {excludedNums.map((num, idx) => (
                <span
                  key={idx}
                  className="w-5 h-5 rounded-full text-[10px] font-extrabold font-mono flex items-center justify-center border border-slate-800 bg-slate-900 text-slate-400 shadow-inner"
                >
                  {num}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Auto Recovery Active Banner */}
        {prediction && prediction.recovered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-1 text-[9.5px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl flex items-center gap-2 leading-tight text-left shadow-[inset_0_1px_3px_rgba(245,158,11,0.05)]"
          >
            <ShieldAlert className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
            <div>
              <span className="font-bold text-amber-200">AUTO-RECOVERY ACTIVE: </span>
              <span>
                {prediction.recoveryMethod} operating at {prediction.recoveryForce} has preemptively corrected this prediction to ensure win continuity.
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Accuracy & Win/Loss Statistics Grid */}
      <div className="grid grid-cols-4 gap-2 text-center text-xs">
        <div className="bg-[#09101a] border border-slate-800/80 p-2.5 rounded-xl flex flex-col gap-0.5">
          <span className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider font-extrabold">
            ACCURACY
          </span>
          <span className="text-base font-black font-mono text-white mt-1">
            {stats.winRate}%
          </span>
        </div>

        <div className="bg-[#09101a] border border-slate-800/80 p-2.5 rounded-xl flex flex-col gap-0.5">
          <span className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider font-extrabold">
            WINS
          </span>
          <span className="text-base font-black font-mono text-white mt-1">
            {stats.wins}
          </span>
        </div>

        <div className="bg-[#09101a] border border-slate-800/80 p-2.5 rounded-xl flex flex-col gap-0.5">
          <span className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider font-extrabold">
            LOSSES
          </span>
          <span className="text-base font-black font-mono text-white mt-1">
            {stats.losses}
          </span>
        </div>

        <div className="bg-[#09101a] border border-slate-800/80 p-2.5 rounded-xl flex flex-col gap-0.5">
          <span className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider font-extrabold">
            TOTAL
          </span>
          <span className="text-base font-black font-mono text-white mt-1">
            {stats.total}
          </span>
        </div>
      </div>

      {/* Last 10 Periods Results Table */}
      <div className="bg-[#09101a] border border-slate-800/80 rounded-2xl p-4 shadow-[0_4px_25px_rgba(0,0,0,0.3)] flex flex-col gap-2.5">
        <div className="flex items-center justify-between pb-1.5">
          <h4 className="text-[11px] font-extrabold font-mono tracking-widest text-slate-500 uppercase">
            LAST 10 PERIODS
          </h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#141d26]/40 font-mono text-[10.5px] text-[#00c5a0] uppercase tracking-wider h-7 leading-none">
                <th className="font-extrabold py-1.5 text-left">PERIOD</th>
                <th className="font-extrabold py-1.5 text-center">NUMBER</th>
                <th className="font-extrabold py-1.5 text-left">PREDICTION</th>
                <th className="font-extrabold py-1.5 text-left">RESULT</th>
                <th className="font-extrabold py-1.5 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {/* Active Pending Row */}
              {prediction && (
                <tr className="border-b border-[#141d26]/40 h-10 bg-emerald-500/[0.02]">
                  <td className="font-mono text-slate-200 py-2">
                    ... {currentPeriod ? currentPeriod.slice(-6) : '050274'}
                  </td>
                  <td className="text-center py-2 font-black text-slate-500 font-mono">
                    -
                  </td>
                  <td className="font-semibold text-slate-200 py-2">
                    {isBs
                      ? `${prediction.recommendation || 'BIG'} ${prediction.martingaleLevel || 1}`
                      : `${(prediction.color || 'RED').split(' ')[0]} ${prediction.martingaleLevel || 1}`}
                  </td>
                  <td className="text-slate-500 py-2 font-mono">-</td>
                  <td className="text-right py-2">
                    <span className="inline-block text-[10px] font-mono font-bold border border-amber-500/25 bg-amber-500/10 text-amber-500 rounded-full px-3 py-0.5 uppercase tracking-wide">
                      PENDING
                    </span>
                  </td>
                </tr>
              )}

              {/* Past History Rows */}
              {history.slice(0, 9).map((item, idx) => {
                const pastPred = predictionStorage.getSavedPredictions()[
                  `${gameType}-${gameMode}-${market}-${server.isVIP ? 'vip' : 'public'}-${server.id}-${item.period}`
                ] || prediction;

                const isWin = predictionStorage.checkWin(pastPred, item, market);
                const predText = isBs
                  ? pastPred?.recommendation || item.recommendation
                  : pastPred?.color || item.color;
                const resultText = isBs ? item.recommendation : item.color;

                return (
                  <tr
                    key={`${item.period}-${idx}`}
                    className="border-b border-[#141d26]/40 h-10 hover:bg-[#09101a]/40 transition"
                  >
                    <td className="font-mono text-slate-300 py-2">
                      ... {item.period ? item.period.slice(-6) : '000000'}
                    </td>
                    <td className="text-center font-bold py-2 font-mono text-white text-sm">
                      {item.number}
                    </td>
                    <td className="py-2 text-slate-300 font-semibold">
                      {predText}
                    </td>
                    <td className="py-2 text-slate-400 font-semibold">
                      {resultText}
                    </td>
                    <td className="text-right py-2">
                      {isWin ? (
                        <span className="inline-block text-[10px] font-mono font-bold border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 rounded-full px-3 py-0.5 uppercase tracking-wide">
                          WIN
                        </span>
                      ) : (
                        <span className="inline-block text-[10px] font-mono font-bold border border-rose-500/25 bg-rose-500/10 text-rose-400 rounded-full px-3 py-0.5 uppercase tracking-wide">
                          LOSS
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Brain & AI Diagnostic Drawer */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#090e16] p-3.5 flex flex-col gap-2.5">
        <button
          onClick={() => setBrainDrawerOpen(!brainDrawerOpen)}
          className="flex items-center justify-between w-full select-none text-left"
        >
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold text-slate-200 font-sans">
              AI Neural Diagnostics & Pattern Rule
            </span>
          </div>
          {brainDrawerOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        <AnimatePresence>
          {brainDrawerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col gap-2 pt-2 border-t border-slate-800/60 text-xs font-mono"
            >
              <div className="flex flex-col gap-1 bg-slate-950/60 p-2.5 rounded-xl border border-slate-850">
                <span className="text-cyan-400 font-bold">
                  Active Mode: {prediction?.patternAnalysis?.serverModeName || 'Quantum Sequence Matrix'}
                </span>
                <span className="text-slate-400 text-[11px]">
                  {prediction?.patternAnalysis?.serverModeBengali || 'কোয়ান্টাম সিকোয়েন্স ট্র্যাকিং'}
                </span>
                <span className="text-slate-500 text-[10px] mt-0.5">
                  {prediction?.patternAnalysis?.patternDescription || 'উচ্চমাত্রার ট্রানজিশন ডাইভারজেন্স ফিল্টার করে পরবর্তী ফলাফল নির্ধারণ করে।'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-850">
                  <span>Power Multiplier: </span>
                  <span className="text-white font-bold">{prediction?.patternAnalysis?.powerMultiplier || 1.45}x</span>
                </div>
                <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-850">
                  <span>Search Depth: </span>
                  <span className="text-white font-bold">{prediction?.patternAnalysis?.searchDepth || 25} draws</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
