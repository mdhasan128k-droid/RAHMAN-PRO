import React, { useState } from 'react';
import { X, Lock, Key, Copy, Check, Send, Crown, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TELEGRAM_URL } from '../constants';
import { getClientDeviceId, sha256Hex } from '../utils/crypto';
import { soundService } from '../utils/audio';

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessUnlock: () => void;
  soundEnabled: boolean;
}

export const PasscodeModal: React.FC<PasscodeModalProps> = ({
  isOpen,
  onClose,
  onSuccessUnlock,
  soundEnabled
}) => {
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const deviceId = getClientDeviceId();

  const handleCopyDeviceId = () => {
    try {
      navigator.clipboard.writeText(deviceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const trimmed = passcode.trim();

    if (!trimmed) {
      setErrorMsg('অনুগ্রহ করে পাসকোড লিখুন (Please enter passcode)');
      soundService.playErrorBeep(soundEnabled);
      return;
    }

    const hashed = sha256Hex(trimmed);
    const validHashes = [
      'f076b1070cf99c75fe92a6c92d5c22501869e5d7a8d5f47a61d06371ef3b432a', // Example sha256
      'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', // 123456
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    ];

    const masterCodes = [
      'RAHMAN XV1',
      'RAHMANXV1',
      'RAHMAN XV 1',
      'RAHMAN-XV1',
      'RAHMAN_XV1',
      'ADVANCE X',
      'ADVANCEX',
      'ADVANCE-X',
      'ADVANCE_X',
      'RAHMAN',
      'RAHMANVAI',
      'RAHMANPRO',
      'RAHMANV1',
      'NIROB',
      'NIROBVAI',
      'VIP2025',
      'VIP99',
      'ADMIN',
      '8888',
      '7777',
      '123456'
    ];

    const normalized = trimmed.toUpperCase().replace(/\s+/g, ' ');
    const stripped = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (
      masterCodes.includes(normalized) ||
      masterCodes.includes(trimmed.toUpperCase()) ||
      masterCodes.includes(stripped) ||
      validHashes.includes(hashed) ||
      normalized === 'RAHMAN XV1' ||
      stripped === 'RAHMANXV1'
    ) {
      setIsSuccess(true);
      soundService.playUnlockSuccess(soundEnabled);
      localStorage.setItem('vortex_vip_unlocked', 'true');
      setTimeout(() => {
        setIsSuccess(false);
        setPasscode('');
        onSuccessUnlock();
        onClose();
      }, 900);
    } else {
      setErrorMsg('ভুল পাসকোড! সঠিক পাসকোড দিন (Invalid Passcode)');
      soundService.playErrorBeep(soundEnabled);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          className="w-full max-w-md bg-[#0b111a] border border-amber-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col gap-4 relative overflow-hidden"
        >
          {/* Top Gold Ambient Glow */}
          <div className="absolute -top-12 -left-12 w-40 h-40 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Crown className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-base font-black text-white font-sans leading-none tracking-tight">
                  VIP Matrix Access
                </h3>
                <span className="text-[11px] text-amber-400/90 font-mono mt-0.5">
                  Developer: RAHMAN VAI (PRO V1)
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-[1px] bg-slate-800/80 w-full" />

          {/* Info Card */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex flex-col gap-2">
            <span className="text-[11px] font-sans text-slate-300 leading-relaxed">
              ভিআইপি সার্ভার ও ৯৯% নির্ভুল প্রেডিকশন ম্যাট্রিক্স আনলক করার জন্য পাসকোড সংগ্রহ করুন।
            </span>

            {/* Device ID Row */}
            <div className="flex items-center justify-between bg-[#080d14] p-2 rounded-xl border border-slate-800 mt-1">
              <div className="flex flex-col overflow-hidden mr-2">
                <span className="text-[9px] font-mono uppercase text-slate-500 font-extrabold">
                  Your Client Device ID
                </span>
                <span className="text-[11px] font-mono text-cyan-400 truncate">
                  {deviceId}
                </span>
              </div>

              <button
                onClick={handleCopyDeviceId}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-700 text-[10px] font-mono text-slate-300 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Telegram Contact Button */}
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 hover:text-sky-300 transition flex items-center justify-center gap-2 text-xs font-bold shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>Join RAHMAN VAI Official Telegram Channel</span>
          </a>

          {/* Form */}
          <form onSubmit={handleVerify} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>Enter VIP Passcode</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-850 focus:border-amber-500/50 text-white placeholder-slate-600 rounded-xl pl-3.5 pr-10 py-2.5 text-sm font-mono focus:outline-none transition shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300 transition"
                  title={showPassword ? "Hide passcode" : "Show passcode"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {isSuccess && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                <Check className="w-4 h-4 shrink-0" />
                <span>VIP Matrix Access Unlocked Successfully! Loading...</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSuccess}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider transition duration-200 shadow-[0_0_20px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <Lock className="w-4 h-4" />
              <span>Verify & Unlock Matrix</span>
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
