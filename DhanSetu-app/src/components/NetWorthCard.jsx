import React from "react";

const NetWorthCard = ({ total, change }) => {
  return (
    <div className="p-6 bg-gradient-to-br from-[#6C8FFF] to-[#8A7BFF] rounded-2xl shadow text-white flex flex-col justify-between">
      <div>
        <h2 className="text-sm opacity-80">Total Net Worth</h2>
        <h1 className="text-3xl font-bold mt-1">₹{total.toLocaleString()}</h1>
      </div>
      <div
        className={`mt-3 text-sm font-medium ${
          change >= 0 ? "text-green-200" : "text-red-200"
        }`}
      >
        {change >= 0 ? "▲" : "▼"} {Math.abs(change)}% today
      </div>
    </div>
  );
};

export default NetWorthCard;
