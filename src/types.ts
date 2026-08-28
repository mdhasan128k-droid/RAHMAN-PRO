export type GameType = 'WINGO' | 'K3' | '5D' | 'TRX';
export type GameMode = '30S' | '1M' | '3M' | '5M' | '10M';
export type MarketType = 'BIG_SMALL' | 'RED_GREEN';

export interface ServerItem {
  id: number;
  name: string;
  emoji: string;
  colorClass?: string;
  initialWinRate: number;
  isVIP?: boolean;
}

export interface PatternAnalysis {
  serverModeName: string;
  serverModeCode: string;
  serverModeBengali: string;
  patternDescription?: string;
  powerMultiplier: number;
  searchDepth: number;
  dragonThreshold: number;
  confidence: number;
  streakCount: number;
  trendRatio: string;
}

export interface PredictionResult {
  number: number;
  recommendation: 'BIG' | 'SMALL' | string;
  color: string;
  confidence: number;
  martingaleLevel?: number;
  digits?: number[];
  recovered?: boolean;
  recoveryMethod?: string;
  recoveryForce?: string;
  patternAnalysis?: PatternAnalysis;
  activeWinRate?: number;
  finalized?: boolean;
  analysisText?: string;
  patternCode?: string;
  momentumBig?: number;
  momentumSmall?: number;
  isRealHistoryAligned?: boolean;
}

export interface DrawItem {
  period: string;
  number: number;
  recommendation: 'BIG' | 'SMALL' | string;
  color: string;
  dice?: number[];
  digits?: number[];
}

export interface StatsSummary {
  winRate: number;
  wins: number;
  losses: number;
  total: number;
}

export interface LeaderboardRankItem {
  rank: number;
  name: string;
  emoji: string;
  isVIP?: boolean;
  wins: number;
  losses: number;
  maxStreak: number;
  winRate: number;
  crownColor: string;
  badgeBg: string;
}

export interface LeaderboardGroup {
  title: string;
  tag: string;
  tagColor: string;
  items: LeaderboardRankItem[];
  streakHolder: {
    name: string;
    emoji: string;
    wins: number;
  };
}
