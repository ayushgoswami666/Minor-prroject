// src/services/marketData.js
const TWELVE_API = import.meta.env.VITE_TWELVEDATA_KEY;
const GOLD_API = import.meta.env.VITE_GOLDAPI_KEY;

/**
 * 🟢 Fetch real-time stock data (BSE/NSE)
 * Example: getStockQuote("RELIANCE.BSE") or ("TCS.NSE")
 */
export async function getStockQuote(symbol) {
  try {
    const res = await fetch(
      `https://api.twelvedata.com/quote?symbol=${symbol}&apikey=${TWELVE_API}`
    );
    const data = await res.json();
    return {
      symbol: data.symbol,
      name: data.name,
      price: parseFloat(data.price),
      change: parseFloat(data.change),
      percent_change: parseFloat(data.percent_change),
    };
  } catch (err) {
    console.error("Error fetching stock data:", err);
    return null;
  }
}

/**
 * 🟡 Fetch gold price in INR (1 oz)
 */
export async function getGoldPrice() {
  try {
    const res = await fetch("https://www.goldapi.io/api/XAU/INR", {
      headers: { "x-access-token": GOLD_API, "Content-Type": "application/json" },
    });
    const data = await res.json();
    return data?.price || null;
  } catch (err) {
    console.error("Error fetching gold:", err);
    return null;
  }
}

/**
 * 📊 Fetch multiple key Indian stocks
 */
export async function getMarketOverview() {
  const symbols = ["RELIANCE.BSE", "TCS.BSE", "HDFCBANK.BSE"];
  const results = await Promise.all(symbols.map((s) => getStockQuote(s)));
  return results.filter((r) => r !== null);
}
