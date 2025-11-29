import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import yahooFinance from "yahoo-finance2";
import fetch from "node-fetch"; // ensure installed
import { createServer } from "http";
import { Server as IOServer } from "socket.io";

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Allowed origins for CORS + Socket
const allowed = ["http://localhost:5173", "http://127.0.0.1:5173"];

// CORS middleware
app.use(
  cors({
    origin: function (origin, cb) {
      if (!origin) return cb(null, true);
      if (allowed.includes(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS: " + origin));
    },
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
  })
);

app.use(express.json());

// Simple alias map (optional)
const COMMON_NSE = {
  TCS: "TCS.NS",
  TATAMOTORS: "TATAMOTORS.NS",
  "TATA MOTORS": "TATAMOTORS.NS",
  RELIANCE: "RELIANCE.NS",
  HDFCBANK: "HDFCBANK.NS",
  HDFC: "HDFC.NS",
  INFY: "INFY.NS",
  INFOSYS: "INFY.NS",
  ITC: "ITC.NS",
};

// Try to fetch quote (with India region)
async function tryQuote(sym) {
  if (!sym) return null;
  try {
    const q = await yahooFinance.quote(sym, {}, { lang: "en-IN", region: "IN" });
    if (q?.regularMarketPrice != null) return sym.toUpperCase();
  } catch (e) {
    console.debug("tryQuote error for", sym, "->", e?.message || e);
  }
  return null;
}

// Symbol resolver
async function resolveNseSymbol(query) {
  const raw = String(query || "").trim();
  if (!raw) return null;

  if (/\.[Nn][Ss]$/.test(raw)) {
    const ok = await tryQuote(raw.toUpperCase());
    if (ok) return ok;
  }

  const alias = COMMON_NSE[raw.toUpperCase()];
  if (alias) {
    const ok = await tryQuote(alias);
    if (ok) return ok;
  }

  let dotNs = await tryQuote(`${raw.toUpperCase()}.NS`);
  if (dotNs) return dotNs;

  const plain = await tryQuote(raw.toUpperCase());
  if (plain) return plain;

  try {
    const res = await yahooFinance.search(
      raw,
      { newsCount: 0, quotesCount: 20 },
      { lang: "en-IN", region: "IN" }
    );
    const nse = (res?.quotes || []).filter(
      (it) =>
        it.exchange === "NSI" ||
        it.exchange === "NSE" ||
        /\.NS$/i.test(it.symbol || "")
    );

    for (const hit of nse) {
      const sym = (hit.symbol || "").toUpperCase();
      const ok = await tryQuote(sym);
      if (ok) return ok;
    }
  } catch (e) {
    console.error("search() failed:", e?.message || e);
  }

  return null;
}

// Fetch stock data
async function fetchStockData(userQuery) {
  const symbol = await resolveNseSymbol(userQuery);
  if (!symbol) return { error: `Symbol not found for "${userQuery}".` };

  try {
    const quote = await yahooFinance.quote(symbol, {}, { lang: "en-IN", region: "IN" });
    const chart = await yahooFinance.chart(
      symbol,
      { range: "7d", interval: "1d" },
      { lang: "en-IN", region: "IN" }
    );

    const history =
      chart?.quotes?.map((q) => ({
        date: q.date,
        open: q.open,
        high: q.high,
        low: q.low,
        close: q.close,
        volume: q.volume,
      })) || [];

    return {
      symbol,
      name: quote.longName || quote.shortName || symbol,
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      currency: quote.currency,
      history,
    };
  } catch (err) {
    console.error("❌ Yahoo Fetch Error:", err?.message || err);
    return { error: "Fetch failed." };
  }
}

/* ---------------------
   HTTP routes (existing)
   --------------------- */
app.get("/", (_req, res) => {
  res.send("✅ Backend Running - DhanSetu AI Server");
});

app.post("/predict", async (req, res) => {
  try {
    const { query } = req.body || {};
    console.log("🔍 User Asked About (HTTP):", query);

    const data = await fetchStockData(query);
    if (data?.error) {
      return res.json({
        reply: `⚠️ ${data.error} Try examples: TCS, TATAMOTORS, RELIANCE.`,
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY in environment");
      return res.status(500).json({ reply: "⚠️ Server misconfiguration: missing API key." });
    }

    const prompt = `
Stock: ${data.name} (${data.symbol})
Current Price: ${data.price} ${data.currency || ""}
Change: ${data.change} (${data.changePercent}%)

Give a short directional view (max 3 lines).
Focus only on uptrend or downtrend.
No disclaimers.
    `;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
        process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const json = await response.json();
    const reply =
      json?.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ No response.";

    res.json({ liveData: data, reply });
  } catch (err) {
    console.error("Prediction Error (HTTP):", err?.message || err);
    res.status(500).json({ reply: "⚠️ Server error." });
  }
});

/* ---------------------
   Socket.IO MCP Server
   --------------------- */
const io = new IOServer(httpServer, {
  cors: {
    origin: allowed,
    methods: ["GET", "POST"],
    credentials: true,
  },
  // optionally set pingInterval/pingTimeout for production tuning
});

io.of("/mcp").on("connection", (socket) => {
  console.log("⭑ MCP client connected:", socket.id, "from", socket.handshake.address);

  // Listen for query events
  socket.on("mcp:query", async ({ id, query }) => {
    try {
      console.log("🔍 User Asked About (MCP):", query, "id:", id);

      // fetch stock data
      const data = await fetchStockData(query);
      if (data?.error) {
        socket.emit("mcp:reply", { id, reply: `⚠️ ${data.error} Try examples: TCS, TATAMOTORS, RELIANCE.`, liveData: null });
        return;
      }

      // ensure API key
      if (!process.env.GEMINI_API_KEY) {
        socket.emit("mcp:reply", { id, reply: "⚠️ Server misconfiguration: missing API key.", liveData: data });
        return;
      }

      const prompt = `
Stock: ${data.name} (${data.symbol})
Current Price: ${data.price} ${data.currency || ""}
Change: ${data.change} (${data.changePercent}%)

Give a short directional view (max 3 lines).
Focus only on uptrend or downtrend.
No disclaimers.
      `;

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
          process.env.GEMINI_API_KEY,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const json = await response.json();
      const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ No response.";

      // emit the reply back to the same socket with the message id
      socket.emit("mcp:reply", { id, reply, liveData: data });
    } catch (err) {
      console.error("Prediction Error (MCP):", err?.message || err);
      socket.emit("mcp:reply", { id, reply: "⚠️ Server error.", liveData: null });
    }
  });

  socket.on("disconnect", (reason) => {
    console.log("⭑ MCP client disconnected:", socket.id, "reason:", reason);
  });
});

/* Start server */
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Backend + MCP Running at http://localhost:${PORT}`);
});
