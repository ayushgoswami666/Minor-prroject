import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useUser, useClerk, RedirectToSignIn } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

// Dummy data — Net Worth Trend
const trendData = [
  { month: "Apr", value: 80000 },
  { month: "May", value: 85000 },
  { month: "Jun", value: 90000 },
  { month: "Jul", value: 95000 },
  { month: "Aug", value: 105000 },
  { month: "Sep", value: 125000 },
];

// Portfolio Mix
const portfolioData = [
  { name: "Stocks", value: 44 },
  { name: "Mutual Funds", value: 28 },
  { name: "FDs", value: 16 },
  { name: "Gold", value: 12 },
];
const COLORS = ["#6C8FFF", "#3ECF8E", "#FFD166", "#FF8A65"];

// Dummy market data (as per current Nov 2025 trends)
const bseData = [
  { date: "Oct 20", value: 80500 },
  { date: "Oct 23", value: 80800 },
  { date: "Oct 26", value: 81500 },
  { date: "Oct 29", value: 82000 },
  { date: "Nov 1", value: 82450 },
  { date: "Nov 3", value: 82900 },
];

const nseData = [
  { date: "Oct 20", value: 24300 },
  { date: "Oct 23", value: 24500 },
  { date: "Oct 26", value: 24700 },
  { date: "Oct 29", value: 24950 },
  { date: "Nov 1", value: 25100 },
  { date: "Nov 3", value: 25280 },
];

const goldData = [
  { date: "Oct 20", value: 72400 },
  { date: "Oct 23", value: 72850 },
  { date: "Oct 26", value: 73200 },
  { date: "Oct 29", value: 73800 },
  { date: "Nov 1", value: 74250 },
  { date: "Nov 3", value: 74800 },
];

const Dashboard = () => {
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  if (!isLoaded) return null;
  if (!isSignedIn) return <RedirectToSignIn />;

  // handler to navigate to history page for a symbol
  const openHistory = (symbol) => {
    if (!symbol) return;
    navigate(`/history/${encodeURIComponent(symbol.toString().toUpperCase())}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4 shadow-sm bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6C8FFF] to-[#8A7BFF] flex items-center justify-center text-white font-bold">
            D
          </div>
          <div>
            <h1 className="text-lg font-semibold">Dhansetu</h1>
            <p className="text-xs text-slate-500">Personal Finance Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-700">
            Hi,{" "}
            <span className="font-medium">
              {user?.firstName || user?.fullName || "User"}
            </span>
          </div>
          <button
            onClick={() => signOut(() => (window.location.href = "/login"))}
            className="px-3 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main content area */}
      <div className="flex gap-6 px-6 py-8">
        {/* Left: main content */}
        <main className="flex-1 space-y-6">
          {/* Hero / Key metrics */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow">
              <p className="text-sm text-slate-500">Account Balance</p>
              <div className="flex items-baseline gap-2">
                <h2 className="text-2xl font-bold">₹1,25,000</h2>
                <span className="text-sm text-green-600">+12.8%</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Available across accounts
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl shadow">
              <p className="text-sm text-slate-500">Monthly Income</p>
              <h2 className="text-2xl font-bold">₹45,000</h2>
              <p className="text-xs text-slate-500 mt-2">Salary + Freelance</p>
            </div>

            <div className="p-5 bg-white rounded-2xl shadow">
              <p className="text-sm text-slate-500">Monthly Expenses</p>
              <h2 className="text-2xl font-bold text-red-500">₹28,500</h2>
              <p className="text-xs text-slate-500 mt-2">Last 30 days</p>
            </div>
          </section>

          {/* Trend and portfolio */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 bg-white rounded-2xl shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Net Worth Trend</h3>
                <p className="text-sm text-slate-500">Last 6 months</p>
              </div>
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <XAxis dataKey="month" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#6C8FFF"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow">
              <h3 className="font-semibold mb-3">Portfolio Mix</h3>
              <div style={{ width: "100%", height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={portfolioData}
                      dataKey="value"
                      outerRadius={70}
                      label
                    >
                      {portfolioData.map((entry, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* 🆕 Market Overview Section */}
          <section className="space-y-6">
            <h2 className="text-lg font-semibold">📊 Market Overview</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* BSE */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => openHistory("BSE")}
                onKeyDown={(e) => e.key === "Enter" && openHistory("BSE")}
                className="p-6 bg-white rounded-2xl shadow cursor-pointer hover:shadow-lg transition"
                aria-label="Open BSE history"
              >
                <h3 className="font-semibold mb-3">BSE Sensex Trend</h3>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={bseData}>
                      <XAxis dataKey="date" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#3ECF8E"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* NSE */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => openHistory("NSE")}
                onKeyDown={(e) => e.key === "Enter" && openHistory("NSE")}
                className="p-6 bg-white rounded-2xl shadow cursor-pointer hover:shadow-lg transition"
                aria-label="Open NSE history"
              >
                <h3 className="font-semibold mb-3">NSE Nifty 50 Trend</h3>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={nseData}>
                      <XAxis dataKey="date" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#6C8FFF"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gold */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => openHistory("GOLD")}
                onKeyDown={(e) => e.key === "Enter" && openHistory("GOLD")}
                className="p-6 bg-white rounded-2xl shadow cursor-pointer hover:shadow-lg transition"
                aria-label="Open Gold history"
              >
                <h3 className="font-semibold mb-3">Gold Bond Price Trend</h3>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={goldData}>
                      <XAxis dataKey="date" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#FFD166"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

          {/* Insights */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 bg-white rounded-2xl shadow">
              <h3 className="font-semibold mb-3">AI Insights</h3>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Consider shifting 5% from stocks to debt for stability.</li>
                <li>• Emergency fund: Aim for 3 months expenses (₹85,500).</li>
                <li>• Top expense categories: Food, Subscriptions, Travel.</li>
              </ul>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow">
              <h3 className="font-semibold mb-3">Upcoming Payments</h3>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Home Loan EMI — 15 Nov — ₹35,000</li>
                <li>• Credit Card Due — 02 Dec — ₹12,400</li>
              </ul>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
