// src/components/StockChart.jsx
import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { DUMMY_HISTORY } from "../services/dummyData";

export default function StockChart({ symbol = "DEFAULT", history: historyProp, compact = true }) {
  const navigate = useNavigate();

  const baseSymbol = useMemo(() => (symbol || "DEFAULT").toString().replace(/\.NS$/i, ""), [symbol]);

  const history = historyProp || DUMMY_HISTORY[baseSymbol] || DUMMY_HISTORY.DEFAULT;

  const chartData = history.map((h) => ({ date: h.date, close: h.close }));

  const handleClick = () => {
    navigate(`/history/${encodeURIComponent(baseSymbol)}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      className="chart-card"
      style={{ cursor: "pointer" }}
      aria-label={`Open ${baseSymbol} history`}
    >
      <div className="flex items-center justify-between px-3 py-2">
        <div className="font-medium">{baseSymbol}</div>
        <div className="text-xs text-gray-400">{compact ? "Click to view" : "View full history"}</div>
      </div>

      <div style={{ width: "100%", height: compact ? 140 : 260 }}>
        <ResponsiveContainer>
          <LineChart data={chartData}>
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis domain={["auto", "auto"]} />
            <Tooltip />
            <Line type="monotone" dataKey="close" stroke="#7c3aed" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
