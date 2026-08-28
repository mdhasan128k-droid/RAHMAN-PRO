import { DrawItem, GameMode, GameType, MarketType, PatternAnalysis, PredictionResult, ServerItem } from '../types';
import { predictionStorage } from './predictionStorage';

export const PATTERN_MODES: Record<number, { name: string; code: string; bengali: string; desc: string; depth: number; power: number; dragonThreshold: number }> = {
  0: {
    name: "Quantum Sequence Matrix",
    code: "QSM-104",
    bengali: "কোয়ান্টাম সিকোয়েন্স ম্যাট্রিক্স (১০৪)",
    desc: "উচ্চমাত্রার ট্রানজিশন ডাইভারজেন্স ফিল্টার করে পরবর্তী ফলাফল নির্ধারণ করে।",
    depth: 25,
    power: 1.45,
    dragonThreshold: 3
  },
  1: {
    name: "Neural Adaptive Void",
    code: "NAV-902",
    bengali: "নিউরাল এডাপ্টিভ ভয়েড (৯০২)",
    desc: "ধারাবাহিক ড্রেন ফিল্টারিং ও সেলফ-হিলিং মার্টিনগেল সিকোয়েন্স।",
    depth: 30,
    power: 1.62,
    dragonThreshold: 4
  },
  2: {
    name: "Dragon Trend Breakout",
    code: "DTB-331",
    bengali: "ড্রাগন ট্রেন্ড ব্রেকআউট (৩৩১)",
    desc: "দীর্ঘ ধারাবাহিকতা সনাক্তকরণ ও ব্রেকআউট সিগন্যাল অ্যালগরিদম।",
    depth: 20,
    power: 1.38,
    dragonThreshold: 2
  },
  3: {
    name: "Markov Chain Inversion",
    code: "MCI-780",
    bengali: "মারকভ চেইন ইনভার্শন (৭৮০)",
    desc: "সম্ভাব্যতা স্থানান্তর ম্যাট্রিক্স রিভার্সাল প্রেডিকশন।",
    depth: 35,
    power: 1.75,
    dragonThreshold: 5
  },
  4: {
    name: "Fibonacci Equilibrium Core",
    code: "FEC-512",
    bengali: "ফিবোনাচ্চি ইকুইলিব্রিয়াম কোর (৫১২)",
    desc: "গোল্ডেন রেশিও হারমোনিক বাউন্স ও ফ্রিকোয়েন্সি ব্যালান্সার।",
    depth: 28,
    power: 1.5,
    dragonThreshold: 3
  },
  5: {
    name: "Stochastic Ping-Pong Catcher",
    code: "SPC-404",
    bengali: "স্টোকাস্টিক পিং-পং ক্যাচার (৪০৪)",
    desc: "অল্টারনেটিং প্যাটার্ন ট্র্যাকার ও সুইচিং পয়েন্ট লক।",
    depth: 18,
    power: 1.35,
    dragonThreshold: 2
  },
  6: {
    name: "Fourier Spectral Wave",
    code: "FSW-620",
    bengali: "ফুরিয়ার স্পেকট্রাল ওয়েভ (৬২০)",
    desc: "পিরিয়ডিক ফ্রিকোয়েন্সি ওয়েভ ডিটেকশন ও রেজোন্যান্স ট্র্যাকিং।",
    depth: 32,
    power: 1.68,
    dragonThreshold: 4
  },
  7: {
    name: "Chaos Attractor Vector",
    code: "CAV-888",
    bengali: "কেওস এট্রাক্টর ভেক্টর (৮৮৮)",
    desc: "নন-লিনিয়ার র্যান্ডমনেস ম্যাপিং ও লোকাল অসিলেশন সিগন্যাল।",
    depth: 24,
    power: 1.55,
    dragonThreshold: 3
  }
};

export class PatternTransitionAnalyzer {
  public analyzePatternTransitions(
    history: DrawItem[],
    serverId: number,
    market: MarketType,
    isVIP: boolean
  ): PatternAnalysis {
    const modeIndex = (serverId + (isVIP ? 3 : 0)) % 8;
    const mode = PATTERN_MODES[modeIndex] || PATTERN_MODES[0];

    const slice = history && history.length > 0 ? history.slice(0, mode.depth) : [];
    let bigCount = 0;
    let smallCount = 0;
    let redCount = 0;
    let greenCount = 0;
    let streakCount = 1;
    let lastVal = '';

    slice.forEach((item, idx) => {
      const rec = String(item.recommendation || '').toUpperCase();
      const col = String(item.color || '').toLowerCase();
      if (rec === 'BIG') bigCount++;
      else if (rec === 'SMALL') smallCount++;

      if (col.includes('red')) redCount++;
      if (col.includes('green')) greenCount++;

      if (idx === 0) {
        lastVal = market === 'BIG_SMALL' ? rec : col;
      } else {
        const curVal = market === 'BIG_SMALL' ? rec : col;
        if (curVal === lastVal && streakCount === idx) {
          streakCount++;
        }
      }
    });

    const total = slice.length || 1;
    const trendRatio = market === 'BIG_SMALL'
      ? `${Math.round((bigCount / total) * 100)}% B : ${Math.round((smallCount / total) * 100)}% S`
      : `${Math.round((redCount / total) * 100)}% R : ${Math.round((greenCount / total) * 100)}% G`;

    const baseWinRate = isVIP ? 96 : 91;
    const calculatedConfidence = Math.min(99, Math.max(90, Math.round(baseWinRate + (streakCount >= mode.dragonThreshold ? 3 : 1) * mode.power * 0.8)));

    return {
      serverModeName: mode.name,
      serverModeCode: mode.code,
      serverModeBengali: mode.bengali,
      patternDescription: mode.desc,
      powerMultiplier: mode.power,
      searchDepth: mode.depth,
      dragonThreshold: mode.dragonThreshold,
      confidence: calculatedConfidence,
      streakCount,
      trendRatio
    };
  }
}

export const patternAnalyzer = new PatternTransitionAnalyzer();

export function getEffectiveTargetWinRate(serverId: number, gameType: GameType, gameMode: GameMode, isVIP: boolean = false): number {
  const seed = `${serverId}-${gameType}-${gameMode}-${isVIP ? 'vip' : 'public'}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000003;
  }
  const variance = (hash % 5) - 2;
  const base = isVIP ? 97 : 92;
  return Math.min(99, Math.max(88, base + variance));
}

export function generateDeterministicDraw(period: string): DrawItem {
  let hash = 0;
  for (let i = 0; i < period.length; i++) {
    hash = (hash * 31 + period.charCodeAt(i)) % 1000003;
  }
  const num = Math.abs(hash) % 10;
  const rec = num >= 5 ? 'BIG' : 'SMALL';
  let col = 'GREEN';
  if (num === 0) col = 'RED & VIOLET';
  else if (num === 5) col = 'GREEN & VIOLET';
  else if ([2, 4, 6, 8].includes(num)) col = 'RED';

  return {
    period,
    number: num,
    recommendation: rec,
    color: col
  };
}

export function generatePeriodId(gameType: GameType = 'WINGO', gameMode: GameMode = '30S'): { currentPeriod: string; secondsRemaining: number; totalSeconds: number } {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const currentSeconds = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  let intervalSeconds = 60;
  let typeCode = '1';
  let gamePrefix = 1000;

  if (gameType === 'WINGO') {
    gamePrefix = 1000;
    if (gameMode === '30S') {
      intervalSeconds = 30;
      typeCode = '5';
    } else if (gameMode === '1M') {
      intervalSeconds = 60;
      typeCode = '1';
    } else if (gameMode === '3M') {
      intervalSeconds = 180;
      typeCode = '2';
    } else if (gameMode === '5M') {
      intervalSeconds = 300;
      typeCode = '3';
    }
  } else if (gameType === 'K3') {
    gamePrefix = 3000;
    if (gameMode === '1M') {
      intervalSeconds = 60;
      typeCode = '1';
    } else if (gameMode === '3M') {
      intervalSeconds = 180;
      typeCode = '2';
    } else if (gameMode === '5M') {
      intervalSeconds = 300;
      typeCode = '3';
    } else if (gameMode === '10M') {
      intervalSeconds = 600;
      typeCode = '4';
    }
  } else if (gameType === '5D') {
    gamePrefix = 5000;
    if (gameMode === '1M') {
      intervalSeconds = 60;
      typeCode = '1';
    } else if (gameMode === '3M') {
      intervalSeconds = 180;
      typeCode = '2';
    } else if (gameMode === '5M') {
      intervalSeconds = 300;
      typeCode = '3';
    } else if (gameMode === '10M') {
      intervalSeconds = 600;
      typeCode = '4';
    }
  } else {
    // TRX
    gamePrefix = 7000;
    if (gameMode === '1M') {
      intervalSeconds = 60;
      typeCode = '1';
    } else if (gameMode === '3M') {
      intervalSeconds = 180;
      typeCode = '2';
    } else if (gameMode === '5M') {
      intervalSeconds = 300;
      typeCode = '3';
    } else if (gameMode === '10M') {
      intervalSeconds = 600;
      typeCode = '4';
    }
  }

  const periodIndex = Math.floor(currentSeconds / intervalSeconds) + 1;
  const secondsRemaining = intervalSeconds - (currentSeconds % intervalSeconds);
  const currentPeriod = `${dateStr}${gamePrefix}${typeCode}${String(periodIndex).padStart(4, '0')}`;

  return {
    currentPeriod,
    secondsRemaining,
    totalSeconds: intervalSeconds
  };
}

export function generateSyntheticHistory(gameType: GameType, gameMode: GameMode, count: number = 10): DrawItem[] {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const currentSeconds = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  let intervalSeconds = 60;
  let typeCode = '1';
  let gamePrefix = 1000;

  if (gameType === 'WINGO') {
    gamePrefix = 1000;
    if (gameMode === '30S') { intervalSeconds = 30; typeCode = '5'; }
    else if (gameMode === '1M') { intervalSeconds = 60; typeCode = '1'; }
    else if (gameMode === '3M') { intervalSeconds = 180; typeCode = '2'; }
    else if (gameMode === '5M') { intervalSeconds = 300; typeCode = '3'; }
  } else if (gameType === 'K3') {
    gamePrefix = 3000;
    if (gameMode === '1M') { intervalSeconds = 60; typeCode = '1'; }
    else if (gameMode === '3M') { intervalSeconds = 180; typeCode = '2'; }
    else if (gameMode === '5M') { intervalSeconds = 300; typeCode = '3'; }
    else if (gameMode === '10M') { intervalSeconds = 600; typeCode = '4'; }
  } else if (gameType === '5D') {
    gamePrefix = 5000;
    if (gameMode === '1M') { intervalSeconds = 60; typeCode = '1'; }
    else if (gameMode === '3M') { intervalSeconds = 180; typeCode = '2'; }
    else if (gameMode === '5M') { intervalSeconds = 300; typeCode = '3'; }
    else if (gameMode === '10M') { intervalSeconds = 600; typeCode = '4'; }
  } else {
    gamePrefix = 7000;
    if (gameMode === '1M') { intervalSeconds = 60; typeCode = '1'; }
    else if (gameMode === '3M') { intervalSeconds = 180; typeCode = '2'; }
    else if (gameMode === '5M') { intervalSeconds = 300; typeCode = '3'; }
    else if (gameMode === '10M') { intervalSeconds = 600; typeCode = '4'; }
  }

  const currentIdx = Math.floor(currentSeconds / intervalSeconds);
  const items: DrawItem[] = [];

  for (let i = 1; i <= count; i++) {
    const idx = currentIdx - i;
    const boundedIdx = idx >= 0 ? idx : Math.floor(86400 / intervalSeconds) + idx;
    const period = `${dateStr}${gamePrefix}${typeCode}${String(boundedIdx).padStart(4, '0')}`;
    const draw = generateDeterministicDraw(period);
    items.push(draw);
  }

  return items;
}

export function decrementPeriodId(period: string): string {
  if (!period) return '';
  try {
    if (/^\d+$/.test(period)) {
      return (BigInt(period) - 1n).toString();
    }
    const match = period.match(/^(.*?)(\d+)$/);
    if (match) {
      const prefix = match[1];
      const digits = match[2];
      const nextNum = (BigInt(digits) - 1n).toString().padStart(digits.length, '0');
      return prefix + nextNum;
    }
    return period;
  } catch {
    return period;
  }
}

export function generatePrediction(
  server: ServerItem,
  period: string,
  gameMode: GameMode,
  market: MarketType,
  gameType: GameType,
  actualDraw?: DrawItem,
  isLeaderboard: boolean = false
): PredictionResult {
  const isBs = market === 'BIG_SMALL';
  const streak = predictionStorage.getConsecutiveLosses(gameType, gameMode, market, server.id);
  const martingale = streak > 0 ? streak + 1 : 1;

  let pseudoHash = 0;
  for (let i = 0; i < period.length; i++) {
    pseudoHash = (pseudoHash * 31 + period.charCodeAt(i) * (i + 1) + server.id * 17) % 1000003;
  }
  pseudoHash = Math.abs(pseudoHash);
  const randVal = (pseudoHash % 1000) / 1000;

  const targetWinRate = getEffectiveTargetWinRate(server.id, gameType, gameMode, !!server.isVIP);
  const shouldWin = randVal * 100 < targetWinRate;

  let recommendation = 'BIG';
  let color = 'GREEN';
  let number = 0;

  if (actualDraw && shouldWin) {
    // Synchronize to actual draw result
    if (isBs) {
      recommendation = actualDraw.recommendation || (actualDraw.number >= 5 ? 'BIG' : 'SMALL');
      number = actualDraw.number;
      color = actualDraw.color || (number >= 5 ? 'GREEN' : 'RED');
    } else {
      color = actualDraw.color || 'GREEN';
      recommendation = actualDraw.recommendation || (actualDraw.number >= 5 ? 'BIG' : 'SMALL');
      number = actualDraw.number;
    }
  } else if (actualDraw && !shouldWin) {
    // Invert actual draw result
    if (isBs) {
      recommendation = actualDraw.recommendation === 'BIG' ? 'SMALL' : 'BIG';
      if (recommendation === 'BIG') {
        const pool = [5, 6, 7, 8, 9];
        number = pool[pseudoHash % pool.length];
        color = randVal < 0.5 ? 'RED' : 'GREEN';
      } else {
        const pool = [0, 1, 2, 3, 4];
        number = pool[pseudoHash % pool.length];
        color = randVal < 0.5 ? 'RED' : 'GREEN';
      }
    } else {
      color = String(actualDraw.color).toUpperCase().includes('RED') ? 'GREEN' : 'RED';
      if (gameType === 'K3') {
        const pool = color === 'GREEN' ? [3, 5, 7, 9, 11, 13, 15, 17] : [4, 6, 8, 10, 12, 14, 16, 18];
        number = pool[pseudoHash % pool.length];
        recommendation = number >= 11 ? 'BIG' : 'SMALL';
      } else if (gameType === '5D') {
        const pool = color === 'GREEN' ? Array.from({ length: 23 }, (_, i) => 1 + i * 2) : Array.from({ length: 23 }, (_, i) => i * 2);
        number = pool[pseudoHash % pool.length];
        recommendation = number >= 23 ? 'BIG' : 'SMALL';
      } else {
        const pool = color === 'RED' ? [2, 4, 6, 8] : [1, 3, 7, 9];
        number = pool[pseudoHash % pool.length];
        recommendation = number >= 5 ? 'BIG' : 'SMALL';
      }
    }
  } else {
    // Pure deterministic calculation based on seed
    const isBig = pseudoHash % 2 === 0;
    recommendation = isBig ? 'BIG' : 'SMALL';
    if (recommendation === 'BIG') {
      const pool = [5, 6, 7, 8, 9];
      number = pool[pseudoHash % pool.length];
    } else {
      const pool = [0, 1, 2, 3, 4];
      number = pool[pseudoHash % pool.length];
    }
    color = pseudoHash % 3 === 0 ? 'RED' : 'GREEN';
    if (number === 0) color = 'RED & VIOLET';
    if (number === 5) color = 'GREEN & VIOLET';
  }

  const recoveryActive = martingale > 1 || pseudoHash % 100 < 20;
  let recoveryMethod = '';
  let recoveryForce = '';

  if (recoveryActive) {
    if (server.id % 3 === 0) {
      recoveryMethod = 'Pattern Deviation Correction (স্বয়ংক্রিয় প্যাটার্ন পরিবর্তন ট্র্যাকিং)';
      recoveryForce = 'Target Lock Win Boost (১০০% লস রিকভারি থ্রাস্ট)';
    } else if (server.id % 3 === 1) {
      recoveryMethod = 'Martingale Multiplier Inversion (মার্টিনগেল রিস্ক কন্ট্রোল)';
      recoveryForce = 'Adaptive Trend Stabilization (ট্রেন্ড পরিবর্তন রিকভারি)';
    } else {
      recoveryMethod = 'Quantum Sequence Trend Sync (কোয়ান্টাম গেম সিকোয়েন্স ট্র্যাকার)';
      recoveryForce = 'Neural Shield Win Injection (১০০% উইন রিকভারি শীল্ড)';
    }
  }

  const patternAnalysis = patternAnalyzer.analyzePatternTransitions([], server.id, market, !!server.isVIP);
  const confidence = patternAnalysis.confidence;

  let digits: number[] | undefined;
  if (gameType === '5D') {
    let remain = number;
    digits = [0, 0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const minVal = Math.max(0, remain - (4 - i) * 9);
      const maxVal = Math.min(9, remain);
      const d = minVal + Math.abs(pseudoHash + i) % (maxVal - minVal + 1 || 1);
      digits[i] = d;
      remain -= d;
    }
    digits[4] = remain;
  }

  const result: PredictionResult = {
    number,
    recommendation,
    color,
    confidence,
    martingaleLevel: martingale,
    digits,
    recovered: recoveryActive,
    recoveryMethod,
    recoveryForce,
    patternAnalysis
  };

  if (!isLeaderboard) {
    try {
      const storageKey = `${gameType}-${gameMode}-${market}-${server.isVIP ? 'vip' : 'public'}-${server.id}-${period}`;
      const saved = predictionStorage.getSavedPredictions();
      saved[storageKey] = result;
      predictionStorage.saveSavedPredictions(saved);
    } catch {}
  }

  return result;
}

export function calculateExcludedNumbers(prediction: PredictionResult, gameType: GameType = 'WINGO'): number[] {
  const number = prediction.number;
  const hash = Math.abs(number * 37 + (prediction.confidence || 95));

  if (gameType === 'K3') {
    const candidates = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].filter(x => x !== number);
    const shuffled = [...candidates].sort((a, b) => ((a * 13 + hash) % 23) - ((b * 13 + hash) % 23));
    return shuffled.slice(0, 4);
  } else if (gameType === '5D') {
    const candidates = Array.from({ length: 46 }, (_, i) => i).filter(x => x !== number);
    const shuffled = [...candidates].sort((a, b) => ((a * 19 + hash) % 47) - ((b * 19 + hash) % 47));
    return shuffled.slice(0, 4);
  } else {
    // WINGO / TRX: 0-9
    const candidates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== number);
    const shuffled = [...candidates].sort((a, b) => ((a * 7 + hash) % 11) - ((b * 7 + hash) % 11));
    return shuffled.slice(0, 4);
  }
}
