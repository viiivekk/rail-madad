import { useState, useEffect } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

const PRIORITY_COLORS = {
  High: "text-red-400 bg-red-400/10 border-red-400/30",
  Medium: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  Low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
};

const STATUS_CONFIG = {
  Pending: { color: "text-slate-400 bg-slate-800", icon: "⏳" },
  Assigned: { color: "text-blue-400 bg-blue-400/10", icon: "📋" },
  "In Progress": { color: "text-amber-400 bg-amber-400/10", icon: "🔧" },
  Resolved: { color: "text-emerald-400 bg-emerald-400/10", icon: "✅" },
};

export default function StaffDashboard() {
  const { user, logout } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/api/staff/complaints");
      setComplaints(res.data);
    } catch (err) {
      console.error("Failed to fetch complaints", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, []);

  const updateStatus = async (complaintId, status) => {
    setUpdating(true);
    try {
      await api.put("/api/staff/update-status", { complaint_id: complaintId, status, note });
      await fetchComplaints();
      if (selected?.complaint_id === complaintId) {
        setSelected((s) => ({ ...s, status }));
      }
      setNote("");
    } catch (err) {
      console.error("Update failed", err);
    } finally {
      setUpdating(false);
    }
  };

  const filtered = filter === "all" ? complaints : complaints.filter((c) => c.status === filter);
  const counts = {
    all: complaints.length,
    Assigned: complaints.filter((c) => c.status === "Assigned").length,
    "In Progress": complaints.filter((c) => c.status === "In Progress").length,
    Resolved: complaints.filter((c) => c.status === "Resolved").length,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-xl">🚆</div>
            <div>
              <h1 className="font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>Staff Dashboard</h1>
              <p className="text-xs text-slate-500">{user?.name} · {user?.department}</p>
            </div>
          </div>
          <button onClick={logout} className="text-sm text-slate-400 hover:text-red-400 transition-colors px-4 py-2 rounded-lg hover:bg-red-500/10">
            Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">
        {/* Left: Complaints List */}
        <div className="flex-1 min-w-0">
          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total", value: counts.all, icon: "📋", key: "all" },
              { label: "Assigned", value: counts.Assigned, icon: "📌", key: "Assigned" },
              { label: "In Progress", value: counts["In Progress"], icon: "🔧", key: "In Progress" },
              { label: "Resolved", value: counts.Resolved, icon: "✅", key: "Resolved" },
            ].map((s) => (
              <button
                key={s.key}
                onClick={() => setFilter(s.key)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  filter === s.key ? "border-orange-500/40 bg-orange-500/10" : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{s.icon}</span>
                  <span className="text-2xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>{s.value}</span>
                </div>
                <p className="text-xs text-slate-400">{s.label}</p>
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800">
              <h2 className="font-semibold text-white text-sm">
                Assigned Complaints
                <span className="ml-2 text-xs text-slate-500 font-normal">{filtered.length} shown</span>
              </h2>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-500">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                Loading complaints...
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <span className="text-4xl block mb-3">📭</span>
                No complaints in this category
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-xs uppercase tracking-wider">
                      {["Complaint ID", "Priority", "Train", "Coach", "Category", "Status", "Submitted"].map((h) => (
                        <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr
                        key={c.complaint_id}
                        onClick={() => setSelected(c)}
                        className={`border-b border-slate-800/50 hover:bg-slate-800/30 cursor-pointer transition-colors ${
                          selected?.complaint_id === c.complaint_id ? "bg-orange-500/5" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-slate-400">{c.complaint_id}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium border rounded-full px-2 py-0.5 ${PRIORITY_COLORS[c.priority]}`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-300">{c.train_number || "—"}</td>
                        <td className="px-4 py-3 text-slate-300">{c.coach_number || "—"}</td>
                        <td className="px-4 py-3 text-slate-300">{c.category}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs rounded-full px-2 py-0.5 ${STATUS_CONFIG[c.status]?.color}`}>
                            {STATUS_CONFIG[c.status]?.icon} {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Detail Panel */}
        {selected && (
          <div className="w-80 flex-shrink-0">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl sticky top-24 overflow-hidden">
              <div className="p-5 border-b border-slate-800 flex items-start justify-between">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">{selected.complaint_id}</p>
                  <h3 className="font-bold text-white text-sm" style={{ fontFamily: "'Syne', sans-serif" }}>
                    {selected.category}
                  </h3>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-600 hover:text-slate-400 text-lg leading-none">×</button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Complaint</p>
                  <p className="text-sm text-slate-300 leading-relaxed bg-slate-800/40 rounded-lg p-3">{selected.complaint_text}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: "Priority", value: selected.priority },
                    { label: "Status", value: selected.status },
                    { label: "Train", value: selected.train_number || "N/A" },
                    { label: "Coach", value: selected.coach_number || "N/A" },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-slate-800/40 rounded-lg p-2">
                      <p className="text-slate-600 mb-0.5">{label}</p>
                      <p className="text-slate-300 font-medium">{value}</p>
                    </div>
                  ))}
                </div>

                {/* Resolution Note */}
                <div>
                  <label className="text-xs text-slate-500 block mb-1.5">Resolution Note</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a resolution note..."
                    rows={3}
                    className="w-full bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50 text-xs resize-none"
                  />
                </div>

                {/* Action Buttons */}
                {selected.status !== "Resolved" && (
                  <div className="space-y-2">
                    {selected.status !== "In Progress" && (
                      <button
                        onClick={() => updateStatus(selected.complaint_id, "In Progress")}
                        disabled={updating}
                        className="w-full py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                      >
                        🔧 Mark In Progress
                      </button>
                    )}
                    <button
                      onClick={() => updateStatus(selected.complaint_id, "Resolved")}
                      disabled={updating}
                      className="w-full py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                    >
                      ✅ Mark Resolved
                    </button>
                  </div>
                )}

                {selected.status === "Resolved" && (
                  <div className="text-center py-2 text-emerald-400 text-xs font-medium">✅ This complaint is resolved</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');
      `}</style>
    </div>
  );
}
