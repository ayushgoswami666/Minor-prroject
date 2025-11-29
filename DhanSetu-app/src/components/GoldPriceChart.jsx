import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const GoldPriceChart = ({ data }) => {
  return (
    <div className="p-6 bg-white rounded-2xl shadow">
      <h3 className="font-semibold mb-3 text-center">🪙 Gold Price (24K)</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <XAxis dataKey="date" hide />
          <YAxis domain={["auto", "auto"]} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#FFD166"
            strokeWidth={2}
            dot={false}
            name="Gold (INR/g)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GoldPriceChart;
