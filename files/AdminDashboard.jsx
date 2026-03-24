import { useState, useEffect, useRef } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);

const CATEGORY_ICONS = {
  Cleaning: "🧹", Electrical: "⚡", Security: "🛡️",
  "Staff Behavior": "👤", Amenities: "🛋️", Other: "📋",
};

const CATEGORY_COLORS = {
  Cleaning: "#f97316", Electrical: "#eab308", Security: "#ef4444",
  "Staff Behavior": "#8b5cf6", Amenities: "#06b6d4", Other: "#6b7280",
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [activeTab, setActiveTab] = useState("overview");
  const trendRef = useRef(null);
  const categoryRef = useRef(null);
  const trendChart = useRef(null);
  const catChart = useRef(null);

  const fetchData = async () => {
    try {
      const params = {};
      if (dateRange.start) params.start_date = dateRange.start;
      if (dateRange.end) params.end_date = dateRange.end;
      const [dashRes, hotRes] = await Promise.all([
        api.get("/api/admin/dashboard", { params }),
        api.get("/api/admin/hotspots"),
      ]);
      setData(dashRes.data);
      setHotspots(hotRes.data);
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (!data || !trendRef.current || !categoryRef.current) return;

    if (trendChart.current) trendChart.current.destroy();
    if (catChart.current) catChart.current.destroy();

    // Trend Chart
    const trendCtx = trendRef.current.getContext("2d");
    trendChart.current = new Chart(trendCtx, {
      type: "line",
      data: {
        labels: data.trend?.map((d) => d.date) || [],
        datasets: [{
          label: "Complaints",
          data: data.trend?.map((d) => d.count) || [],
          borderColor: "#f97316",
          backgroundColor: "rgba(249,115,22,0.08)",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "#f97316",
          pointBorderColor: "#0f172a",
          pointBorderWidth: 2,
          pointRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1e293b",
            titleColor: "#94a3b8",
            bodyColor: "#f8fafc",
            borderColor: "#334155",
            borderWidth: 1,
          },
        },
        scales: {
          x: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#475569", font: { size: 11 } } },
          y: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#475569", font: { size: 11 } }, beginAtZero: true },
        },
      },
    });

    // Category Chart
    const catCtx = categoryRef.current.getContext("2d");
    const cats = Object.entries(data.category_distribution || {});
    catChart.current = new Chart(catCtx, {
      type: "doughnut",
      data: {
        labels: cats.map(([k]) => k),
        datasets: [{
          data: cats.map(([, v]) => v),
          backgroundColor: cats.map(([k]) => CATEGORY_COLORS[k] || "#6b7280"),
          borderColor: "#0f172a",
          borderWidth: 3,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: "#94a3b8", padding: 16, font: { size: 11 } },
          },
          tooltip: {
            backgroundColor: "#1e293b",
            titleColor: "#94a3b8",
            bodyColor: "#f8fafc",
            borderColor: "#334155",
            borderWidth: 1,
          },
        },
        cutout: "70%",
      },
    });

    return () => {
      trendChart.current?.destroy();
      catChart.current?.destroy();
    };
  }, [data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const kpis = [
    { label: "Total Complaints", value: data?.total || 0, icon: "📋", change: "+12%", up: true },
    { label: "Resolved", value: data?.resolved || 0, icon: "✅", change: "+8%", up: true },
    { label: "Pending", value: data?.pending || 0, icon: "⏳", change: "-5%", up: false },
    {
      label: "Avg Resolution",
      value: data?.avg_resolution_time ? `${Math.round(data.avg_resolution_time)}h` : "—",
      icon: "⏱️", change: "-2h", up: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-xl">🚆</div>
            <div>
              <h1 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Admin Dashboard</h1>
              <p className="text-xs text-slate-500">Rail Madad AI · {user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input type="date" value={dateRange.start} onChange={(e) => setDateRange((d) => ({ ...d, start: e.target.value }))}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-300 text-xs focus:outline-none focus:border-orange-500/50" />
              <span className="text-slate-600 text-xs">to</span>
              <input type="date" value={dateRange.end} onChange={(e) => setDateRange((d) => ({ ...d, end: e.target.value }))}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-300 text-xs focus:outline-none focus:border-orange-500/50" />
              <button onClick={fetchData} className="px-3 py-2 bg-orange-500 hover:bg-orange-400 text-white rounded-lg text-xs font-medium transition-colors">Apply</button>
            </div>
            <button onClick={logout} className="text-sm text-slate-400 hover:text-red-400 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/10">Sign Out</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <span className="text-2xl">{k.icon}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${k.up ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10"}`}>
                  {k.change}
                </span>
              </div>
              <p className="text-3xl font-black text-white mb-1" style={{ fontFamily: "'Syne', sans-serif" }}>{k.value}</p>
              <p className="text-xs text-slate-500">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-3 gap-6">
          {/* Trend Chart */}
          <div className="col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Complaint Trends</h3>
                <p className="text-xs text-slate-500 mt-0.5">Daily complaint volume over time</p>
              </div>
              <span className="text-xs text-slate-500 bg-slate-800 px-3 py-1.5 rounded-lg">Last 30 days</span>
            </div>
            <div style={{ height: 220 }}>
              <canvas ref={trendRef} />
            </div>
          </div>

          {/* Category Donut */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="mb-4">
              <h3 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Category Split</h3>
              <p className="text-xs text-slate-500 mt-0.5">Distribution by type</p>
            </div>
            <div style={{ height: 220 }}>
              <canvas ref={categoryRef} />
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-white mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>Category Insights</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(data?.category_distribution || {}).map(([cat, count]) => {
              const total = data?.total || 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={cat} className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{CATEGORY_ICONS[cat] || "📋"}</span>
                    <span className="text-sm font-medium text-white">{cat}</span>
                  </div>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-2xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>{count}</span>
                    <span className="text-xs text-slate-500">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] || "#6b7280" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hotspots */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-lg">🔥</span>
            <div>
              <h3 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Hotspot Analysis</h3>
              <p className="text-xs text-slate-500">Trains & coaches with recurring complaints</p>
            </div>
          </div>
          {hotspots.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">No hotspot data available yet</p>
          ) : (
            <div className="space-y-3">
              {hotspots.map((h, i) => (
                <div key={i} className="flex items-center gap-4 bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-700/50">
                  <span className="text-lg font-black text-slate-600" style={{ fontFamily: "'Syne', sans-serif" }}>#{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium text-sm">Train {h.train_number}</span>
                      {h.coach_number && <span className="text-xs text-slate-500 bg-slate-700 px-2 py-0.5 rounded">Coach {h.coach_number}</span>}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Top issue: {h.top_category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-orange-400">{h.complaint_count}</p>
                    <p className="text-xs text-slate-600">complaints</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');
      `}</style>
    </div>
  );
}
