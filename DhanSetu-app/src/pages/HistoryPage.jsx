// src/pages/HistoryPage.jsx
import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { DUMMY_HISTORY } from "../services/dummyData";

export default function HistoryPage() {
  const { symbol } = useParams();
  const navigate = useNavigate();

  const base = useMemo(() => (symbol || "DEFAULT").toString().replace(/\.NS$/i, ""), [symbol]);

  const history = DUMMY_HISTORY[base] || DUMMY_HISTORY.DEFAULT;

  const chartData = history.map((h) => ({
    date: h.date,
    open: h.open,
    high: h.high,
    low: h.low,
    close: h.close,
    volume: h.volume,
  }));

  return (
    <div className="p-6">
      <button onClick={() => navigate(-1)} className="mb-4 px-3 py-1 bg-gray-200 rounded">◀ Back</button>

      <h2 className="text-xl font-semibold mb-2">{base} — Dummy History</h2>
      <div className="text-sm text-gray-600 mb-4">This page displays local dummy data (no backend call).</div>

      <div style={{ width: "100%", height: 360 }} className="mb-6">
        <ResponsiveContainer>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" minTickGap={20} />
            <YAxis domain={["auto", "auto"]} />
            <Tooltip />
            <Line dataKey="close" stroke="#6b46c1" strokeWidth={2} dot={{ r: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="font-semibold mb-2">Date-wise data (dummy)</h3>
        <div className="overflow-auto border rounded">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2">Date</th>
                <th className="p-2">Open</th>
                <th className="p-2">High</th>
                <th className="p-2">Low</th>
                <th className="p-2">Close</th>
                <th className="p-2">Volume</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row, idx) => (
                <tr key={idx} className={idx % 2 ? "bg-white" : "bg-gray-50"}>
                  <td className="p-2">{row.date}</td>
                  <td className="p-2">{row.open}</td>
                  <td className="p-2">{row.high}</td>
                  <td className="p-2">{row.low}</td>
                  <td className="p-2">{row.close}</td>
                  <td className="p-2">{row.volume}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
