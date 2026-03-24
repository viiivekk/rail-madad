import { useState } from "react";
import api from "../utils/api";

const STATUS_CONFIG = {
  Pending: { color: "text-slate-400 bg-slate-400/10 border-slate-400/30", icon: "⏳" },
  Assigned: { color: "text-blue-400 bg-blue-400/10 border-blue-400/30", icon: "📋" },
  "In Progress": { color: "text-amber-400 bg-amber-400/10 border-amber-400/30", icon: "🔧" },
  Resolved: { color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30", icon: "✅" },
};

const PRIORITY_COLORS = {
  High: "text-red-400 bg-red-400/10 border-red-400/30",
  Medium: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  Low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
};

export default function TrackComplaint({ onBack }) {
  const [complaintId, setComplaintId] = useState("");
  const [loading, setLoading] = useState(false);
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!complaintId.trim()) return;
    setLoading(true); setError(""); setComplaint(null);
    try {
      const res = await api.get(`/api/complaint/${complaintId.trim()}`);
      setComplaint(res.data);
    } catch (err) {
      setError(err.response?.status === 404 ? "No complaint found with this ID." : "Error fetching complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercent = (status) => {
    const steps = ["Pending", "Assigned", "In Progress", "Resolved"];
    return ((steps.indexOf(status) + 1) / steps.length) * 100;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <header className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-xl">🚆</div>
            <div>
              <h1 className="font-bold text-white text-lg" style={{ fontFamily: "'Syne', sans-serif" }}>Rail Madad AI</h1>
              <p className="text-xs text-slate-500">Complaint Tracker</p>
            </div>
          </div>
          <button onClick={onBack} className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-slate-800">
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black text-white mb-3" style={{ fontFamily: "'Syne', sans-serif", letterSpacing: "-0.03em" }}>
            Track Your Complaint
          </h2>
          <p className="text-slate-400">Enter your complaint ID to see real-time status</p>
        </div>

        <form onSubmit={handleTrack} className="flex gap-3 mb-8">
          <input
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            placeholder="Enter Complaint ID (e.g., RM-20241201-ABCD)"
            className="flex-1 bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20 text-sm font-mono transition-all"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-colors disabled:opacity-50 text-sm whitespace-nowrap"
          >
            {loading ? "..." : "Track 🔍"}
          </button>
        </form>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm mb-6">⚠️ {error}</div>
        )}

        {complaint && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 font-mono mb-1">{complaint.complaint_id}</p>
                <h3 className="font-bold text-white text-lg" style={{ fontFamily: "'Syne', sans-serif" }}>
                  {complaint.category} Complaint
                </h3>
                <p className="text-slate-400 text-sm mt-1">{new Date(complaint.created_at).toLocaleString()}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`text-xs font-medium border rounded-full px-3 py-1 ${STATUS_CONFIG[complaint.status]?.color}`}>
                  {STATUS_CONFIG[complaint.status]?.icon} {complaint.status}
                </span>
                <span className={`text-xs font-medium border rounded-full px-3 py-1 ${PRIORITY_COLORS[complaint.priority]}`}>
                  {complaint.priority} Priority
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="px-6 py-4 border-b border-slate-800">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                {["Pending", "Assigned", "In Progress", "Resolved"].map((s) => (
                  <span key={s} className={complaint.status === s ? "text-orange-400 font-medium" : ""}>{s}</span>
                ))}
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-700"
                  style={{ width: `${getProgressPercent(complaint.status)}%` }}
                />
              </div>
            </div>

            {/* Details */}
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Complaint Description</p>
                <p className="text-slate-300 text-sm leading-relaxed bg-slate-800/40 rounded-xl p-3">{complaint.complaint_text}</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {complaint.train_number && <MiniCard label="Train" value={complaint.train_number} />}
                {complaint.coach_number && <MiniCard label="Coach" value={complaint.coach_number} />}
                <MiniCard label="Department" value={complaint.assigned_department} />
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');
      `}</style>
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div className="bg-slate-800/40 rounded-xl p-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-white text-sm font-medium">{value || "N/A"}</p>
    </div>
  );
}
