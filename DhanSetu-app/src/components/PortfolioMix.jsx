import React from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#6C8FFF", "#3ECF8E", "#FFD166", "#FF6B6B"];

const PortfolioMix = () => {
  const data = [
    { name: "Stocks", value: 45 },
    { name: "Mutual Funds", value: 25 },
    { name: "Gold", value: 15 },
    { name: "Bonds", value: 15 },
  ];

  return (
    <div className="p-6 bg-white rounded-2xl shadow">
      <h3 className="font-semibold mb-3 text-center">💼 Portfolio Mix</h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={90}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PortfolioMix;
