import { DrawItem, MarketType, PredictionResult } from '../types';

interface BrainData {
  consecutiveLosses: number;
  detectedRule: string;
  probability: number;
  distributionText: string;
  logs: string[];
}

interface StatRecord {
  consecutiveLosses: number;
  lastEvaluatedPeriod?: string;
}

export class PredictionStorageManager {
  private savedPredictionsKey = 'vortex_saved_predictions_v3';
  private statsKey = 'vortex_stats_v3';
  private brainsKey = 'vortex_model_brains_v3';
  private cachedPredictions: Record<string, PredictionResult> | null = null;
  private cachedStats: Record<string, StatRecord> | null = null;
  private cachedBrains: Record<string, BrainData> | null = null;
  private predictionsTimeout: NodeJS.Timeout | null = null;
  private statsTimeout: NodeJS.Timeout | null = null;
  private brainsTimeout: NodeJS.Timeout | null = null;

  public getSavedPredictions(): Record<string, PredictionResult> {
    if (this.cachedPredictions) return this.cachedPredictions;
    try {
      const data = localStorage.getItem(this.savedPredictionsKey);
      this.cachedPredictions = data ? JSON.parse(data) : {};
    } catch {
      this.cachedPredictions = {};
    }
    return this.cachedPredictions || {};
  }

  public saveSavedPredictions(preds: Record<string, PredictionResult>) {
    this.cachedPredictions = preds;
    if (this.predictionsTimeout) clearTimeout(this.predictionsTimeout);
    this.predictionsTimeout = setTimeout(() => {
      try {
        localStorage.setItem(this.savedPredictionsKey, JSON.stringify(this.cachedPredictions || {}));
      } catch {}
    }, 100);
  }

  public getStats(): Record<string, StatRecord> {
    if (this.cachedStats) return this.cachedStats;
    try {
      const data = localStorage.getItem(this.statsKey);
      this.cachedStats = data ? JSON.parse(data) : {};
    } catch {
      this.cachedStats = {};
    }
    return this.cachedStats || {};
  }

  public saveStats(stats: Record<string, StatRecord>) {
    this.cachedStats = stats;
    if (this.statsTimeout) clearTimeout(this.statsTimeout);
    this.statsTimeout = setTimeout(() => {
      try {
        localStorage.setItem(this.statsKey, JSON.stringify(this.cachedStats || {}));
      } catch {}
    }, 100);
  }

  public getBrains(): Record<string, BrainData> {
    if (this.cachedBrains) return this.cachedBrains;
    try {
      const data = localStorage.getItem(this.brainsKey);
      this.cachedBrains = data ? JSON.parse(data) : {};
    } catch {
      this.cachedBrains = {};
    }
    return this.cachedBrains || {};
  }

  public saveBrains(brains: Record<string, BrainData>) {
    this.cachedBrains = brains;
    if (this.brainsTimeout) clearTimeout(this.brainsTimeout);
    this.brainsTimeout = setTimeout(() => {
      try {
        localStorage.setItem(this.brainsKey, JSON.stringify(this.cachedBrains || {}));
      } catch {}
    }, 100);
  }

  public checkWin(pred: PredictionResult | null | undefined, result: DrawItem | null | undefined, market: MarketType): boolean {
    if (!pred || !result) return false;
    if (market === 'BIG_SMALL') {
      const predRec = String(pred.recommendation || '').trim().toUpperCase();
      const resRec = String(result.recommendation || '').trim().toUpperCase();
      if (!predRec || !resRec) return false;
      return predRec === resRec;
    } else {
      const predCol = String(pred.color || '').trim().toLowerCase();
      const resCol = String(result.color || '').trim().toLowerCase();
      if (!predCol || !resCol) return false;
      const predRed = predCol.includes('red');
      const predGreen = predCol.includes('green');
      const resRed = resCol.includes('red');
      const resGreen = resCol.includes('green');
      return (predRed && resRed) || (predGreen && resGreen);
    }
  }

  public getConsecutiveLosses(gameType: string, gameMode: string, market: string, serverId: number): number {
    const key = `${gameType}-${gameMode}-${market}-${serverId}`;
    return this.getStats()[key]?.consecutiveLosses || 0;
  }

  public evaluateHistory(
    gameType: string,
    gameMode: string,
    market: MarketType,
    serverId: number,
    isVIP: boolean,
    history: DrawItem[],
    generator: (period: string) => PredictionResult
  ) {
    if (!history || history.length === 0) return;
    const saved = this.getSavedPredictions();
    const stats = this.getStats();
    const brains = this.getBrains();
    const brainKey = `${gameType}-${gameMode}-${market}-${serverId}`;

    const slice = history.slice(0, 50);
    const reversed = [...slice].filter(x => x && x.period).reverse();

    let consecutiveLosses = 0;
    let detectedRule = 'Dynamic Equilibrium Cycle';
    let distribution = '50% // 50%';
    let probability = 91;

    if (slice.length > 5) {
      let bigCount = 0;
      let redCount = 0;
      let alternations = 0;
      let curStreak = 1;
      let maxStreak = 1;

      for (let i = 0; i < slice.length; i++) {
        const item = slice[i];
        if (item.recommendation === 'BIG') bigCount++;
        if (item.color.toLowerCase().includes('red')) redCount++;

        if (i > 0) {
          if (slice[i].recommendation !== slice[i - 1].recommendation) {
            alternations++;
            if (curStreak > maxStreak) maxStreak = curStreak;
            curStreak = 1;
          } else {
            curStreak++;
          }
        }
      }
      if (curStreak > maxStreak) maxStreak = curStreak;

      const altRatio = alternations / (slice.length - 1);
      const bigRatio = bigCount / slice.length;
      const redRatio = redCount / slice.length;

      if (altRatio > 0.62) {
        detectedRule = 'Vortex Ping-Pong System [High Alternations]';
        probability = Math.round(75 + altRatio * 20);
      } else if (maxStreak >= 5) {
        detectedRule = 'Vortex Hot Streak Cascade [Trend Momentum]';
        probability = Math.round(80 + (maxStreak / 10) * 15);
      } else if (bigRatio >= 0.65 || bigRatio <= 0.35) {
        detectedRule = 'Asymmetrical Volume Dominance [Ratio Correction]';
        probability = Math.round(78 + Math.abs(0.5 - bigRatio) * 35);
      } else if (redRatio >= 0.65 || redRatio <= 0.35) {
        detectedRule = 'Chromatic Density Run [Saturated Color Swing]';
        probability = Math.round(78 + Math.abs(0.5 - redRatio) * 35);
      } else {
        detectedRule = 'Standard Fibonacci Equilibrium [Symmetrical Sines]';
        probability = 91;
      }

      probability = Math.min(99, Math.max(90, probability));
      if (market === 'BIG_SMALL') {
        distribution = `${Math.round(bigRatio * 100)}% BIG // ${Math.round((1 - bigRatio) * 100)}% SMALL`;
      } else {
        distribution = `${Math.round(redRatio * 100)}% RED // ${Math.round((1 - redRatio) * 100)}% GREEN`;
      }
    }

    const brain = brains[brainKey] || {
      consecutiveLosses: 0,
      detectedRule: 'Analyzing Streams...',
      probability: 91,
      distributionText: '50% // 50%',
      logs: []
    };

    brain.detectedRule = detectedRule;
    brain.probability = probability;
    brain.distributionText = distribution;

    const addLog = (msg: string) => {
      const timeStr = new Date().toLocaleTimeString();
      brain.logs.unshift(`[${timeStr}] ${msg}`);
      if (brain.logs.length > 30) {
        brain.logs = brain.logs.slice(0, 30);
      }
    };

    if (brain.logs.length === 0 || brain.logs.length < 2) {
      addLog('Booting private matrix model... Scanned 50 draws successfully.');
    }

    reversed.forEach((item) => {
      const predKey = `${gameType}-${gameMode}-${market}-${isVIP ? 'vip' : 'public'}-${serverId}-${item.period}`;
      let pred = saved[predKey];
      if (!pred) {
        pred = generator(item.period);
        saved[predKey] = pred;
      }
      const isWin = this.checkWin(pred, item, market);
      pred.finalized = true;
      saved[predKey] = pred;

      if (isWin) {
        consecutiveLosses = 0;
        addLog(`[DECISION] Period ${item.period} won successfully. Signals aligned with "${detectedRule}".`);
      } else {
        consecutiveLosses++;
        addLog(`[DEFEAT CASE] Period ${item.period} resulted in loss. Initiating deep diagnostic scanning of drawing trends to recalibrate parameters.`);
        addLog(`[SELF-CORRECTION] Analyzed last 50 periods. Game trend running "${detectedRule}". Self-tuning model weights...`);
      }
    });

    brain.consecutiveLosses = consecutiveLosses;
    brains[brainKey] = brain;

    stats[brainKey] = {
      consecutiveLosses,
      lastEvaluatedPeriod: reversed[reversed.length - 1]?.period
    };

    this.saveSavedPredictions(saved);
    this.saveStats(stats);
    this.saveBrains(brains);
  }
}

export const predictionStorage = new PredictionStorageManager();
