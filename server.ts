import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health API
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "RAHMAN VAI PRO V1 Forecast Server", time: new Date().toISOString() });
  });

  // Wingo Live Draw History Endpoint
  app.get("/api/wingo-history", (req, res) => {
    const mode = (req.query.mode as string) || "30S";
    const history = generateMockHistory("WINGO", mode);
    res.json({ success: true, data: history });
  });

  // K3 Live Draw History Endpoint
  app.get("/api/k3-history", (req, res) => {
    const mode = (req.query.mode as string) || "1M";
    const history = generateMockHistory("K3", mode);
    res.json({ success: true, data: history });
  });

  // 5D Live Draw History Endpoint
  app.get("/api/5d-history", (req, res) => {
    const mode = (req.query.mode as string) || "1M";
    const history = generateMockHistory("5D", mode);
    res.json({ success: true, data: history });
  });

  // TRX Live Draw History Endpoint
  app.get("/api/trx-history", (req, res) => {
    const mode = (req.query.mode as string) || "1M";
    const history = generateMockHistory("TRX", mode);
    res.json({ success: true, data: history });
  });

  // Vite development middleware or static production serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 RAHMAN VAI PRO V1 AI Server running on port ${PORT}`);
  });
}

function generateMockHistory(gameType: string, gameMode: string) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  const dateStr = `${year}${month}${day}`;

  const currentSeconds = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  let intervalSeconds = 60;
  let typeCode = "1";
  let gamePrefix = 1000;

  if (gameType === "WINGO") {
    gamePrefix = 1000;
    if (gameMode === "30S") { intervalSeconds = 30; typeCode = "5"; }
    else if (gameMode === "1M") { intervalSeconds = 60; typeCode = "1"; }
    else if (gameMode === "3M") { intervalSeconds = 180; typeCode = "2"; }
    else if (gameMode === "5M") { intervalSeconds = 300; typeCode = "3"; }
  } else if (gameType === "K3") {
    gamePrefix = 3000;
    if (gameMode === "1M") { intervalSeconds = 60; typeCode = "1"; }
    else if (gameMode === "3M") { intervalSeconds = 180; typeCode = "2"; }
    else if (gameMode === "5M") { intervalSeconds = 300; typeCode = "3"; }
    else if (gameMode === "10M") { intervalSeconds = 600; typeCode = "4"; }
  } else if (gameType === "5D") {
    gamePrefix = 5000;
    if (gameMode === "1M") { intervalSeconds = 60; typeCode = "1"; }
    else if (gameMode === "3M") { intervalSeconds = 180; typeCode = "2"; }
    else if (gameMode === "5M") { intervalSeconds = 300; typeCode = "3"; }
    else if (gameMode === "10M") { intervalSeconds = 600; typeCode = "4"; }
  } else {
    gamePrefix = 7000;
    if (gameMode === "1M") { intervalSeconds = 60; typeCode = "1"; }
    else if (gameMode === "3M") { intervalSeconds = 180; typeCode = "2"; }
    else if (gameMode === "5M") { intervalSeconds = 300; typeCode = "3"; }
    else if (gameMode === "10M") { intervalSeconds = 600; typeCode = "4"; }
  }

  const currentIdx = Math.floor(currentSeconds / intervalSeconds);
  const items = [];

  for (let i = 1; i <= 20; i++) {
    const idx = currentIdx - i;
    const boundedIdx = idx >= 0 ? idx : Math.floor(86400 / intervalSeconds) + idx;
    const period = `${dateStr}${gamePrefix}${typeCode}${String(boundedIdx).padStart(4, "0")}`;
    
    let hash = 0;
    for (let j = 0; j < period.length; j++) {
      hash = (hash * 31 + period.charCodeAt(j)) % 1000003;
    }
    const num = Math.abs(hash) % 10;
    const rec = num >= 5 ? "BIG" : "SMALL";
    let col = "GREEN";
    if (num === 0) col = "RED & VIOLET";
    else if (num === 5) col = "GREEN & VIOLET";
    else if ([2, 4, 6, 8].includes(num)) col = "RED";

    items.push({
      period,
      number: num,
      recommendation: rec,
      color: col
    });
  }

  return items;
}

startServer();
