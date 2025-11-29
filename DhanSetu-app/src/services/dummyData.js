// src/services/dummyData.js
// Simple per-symbol dummy time-series (7 days). Add more symbols if needed.
export const DUMMY_HISTORY = {
  TCS: [
    { date: "2025-11-21", open: 3200, high: 3250, low: 3180, close: 3235, volume: 1200000 },
    { date: "2025-11-20", open: 3180, high: 3210, low: 3150, close: 3190, volume: 980000 },
    { date: "2025-11-19", open: 3150, high: 3190, low: 3120, close: 3175, volume: 870000 },
    { date: "2025-11-18", open: 3100, high: 3160, low: 3090, close: 3140, volume: 920000 },
    { date: "2025-11-17", open: 3050, high: 3110, low: 3030, close: 3095, volume: 760000 },
    { date: "2025-11-16", open: 3000, high: 3070, low: 2980, close: 3055, volume: 810000 },
    { date: "2025-11-15", open: 2950, high: 3020, low: 2920, close: 2990, volume: 700000 },
  ],
  RELIANCE: [
    { date: "2025-11-21", open: 2450, high: 2475, low: 2430, close: 2460, volume: 1100000 },
    { date: "2025-11-20", open: 2430, high: 2450, low: 2410, close: 2440, volume: 900000 },
    { date: "2025-11-19", open: 2400, high: 2435, low: 2385, close: 2420, volume: 850000 },
    { date: "2025-11-18", open: 2380, high: 2410, low: 2360, close: 2395, volume: 780000 },
    { date: "2025-11-17", open: 2350, high: 2390, low: 2340, close: 2370, volume: 740000 },
    { date: "2025-11-16", open: 2320, high: 2360, low: 2310, close: 2345, volume: 700000 },
    { date: "2025-11-15", open: 2290, high: 2330, low: 2280, close: 2310, volume: 680000 },
  ],
  DEFAULT: [
    { date: "2025-11-21", open: 100, high: 110, low: 95, close: 105, volume: 10000 },
    { date: "2025-11-20", open: 98, high: 105, low: 92, close: 100, volume: 12000 },
    { date: "2025-11-19", open: 95, high: 102, low: 90, close: 98, volume: 9000 },
    { date: "2025-11-18", open: 93, high: 99, low: 88, close: 95, volume: 8500 },
    { date: "2025-11-17", open: 90, high: 96, low: 85, close: 92, volume: 7800 },
    { date: "2025-11-16", open: 88, high: 94, low: 84, close: 90, volume: 7400 },
    { date: "2025-11-15", open: 85, high: 90, low: 82, close: 88, volume: 6800 },
  ],
};
