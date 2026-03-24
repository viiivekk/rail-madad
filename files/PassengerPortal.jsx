import { useState } from "react";
import api from "../utils/api";

const CATEGORY_ICONS = {
  Cleaning: "🧹", Electrical: "⚡", Security: "🛡️",
  "Staff Behavior": "👤", Amenities: "🛋️", Other: "📋",
};

const PRIORITY_COLORS = {
  High: "text-red-400 bg-red-400/10 border-red-400/30",
  Medium: "text-amber-400 bg-amber-400/10 border-amber-400/30",
  Low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
};

export default function PassengerPortal({ onLogin, onTrack }) {
  const [form, setForm] = useState({ complaint_text: "", train_number: "", coach_number: "", pnr_number: "" });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (name === "complaint_text") setCharCount(value.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.complaint_text.trim()) { setError("Please describe your complaint."); return; }
    setSubmitting(true); setError("");
    try {
      const res = await api.post("/api/complaint", form);
      setResult(res.data);
      setForm({ complaint_text: "", train_number: "", coach_number: "", pnr_number: "" });
      setCharCount(0);
    } catch (err) {
      setError(err.response?.data?.detail || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Noise texture overlay */}
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
      }} />

      {/* Header */}
      <header className="relative border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-xl shadow-lg shadow-orange-500/20">
              🚆
            </div>
            <div>
              <h1 className="font-bold text-white text-lg leading-none" style={{ fontFamily: "'Syne', sans-serif", letterSpacing: "-0.02em" }}>
                Rail Madad AI
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">Intelligent Complaint Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onTrack} className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-slate-800">
              Track Complaint
            </button>
            <button onClick={onLogin} className="text-sm bg-orange-500 hover:bg-orange-400 text-white px-4 py-2 rounded-lg font-medium transition-colors">
              Staff Login
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-1.5 text-xs text-orange-400 font-medium mb-6 uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" />
            AI-Powered Classification
          </div>
          <h2 className="text-5xl font-black text-white mb-4" style={{ fontFamily: "'Syne', sans-serif", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
            Report Your Railway<br />
            <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">Complaint</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
            Submit your complaint and our AI engine will instantly classify, prioritize, and route it to the right department.
          </p>
        </div>

        {/* Success Card */}
        {result && (
          <div className="mb-10 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-2xl flex-shrink-0">✅</div>
              <div className="flex-1">
                <h3 className="text-emerald-400 font-bold text-xl mb-1" style={{ fontFamily: "'Syne', sans-serif" }}>Complaint Registered!</h3>
                <p className="text-slate-400 text-sm mb-5">Your complaint has been received and processed by our AI engine.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <InfoCard label="Complaint ID" value={result.complaint_id} mono />
                  <InfoCard label="Category" value={`${CATEGORY_ICONS[result.category] || "📋"} ${result.category}`} />
                  <InfoCard label="Priority" value={result.priority} colorClass={PRIORITY_COLORS[result.priority]} />
                  <InfoCard label="Routed To" value={result.assigned_department} />
                </div>
              </div>
            </div>
            <button onClick={() => setResult(null)} className="mt-6 text-sm text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-2">
              Submit another complaint
            </button>
          </div>
        )}

        {/* Form */}
        {!result && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
            {/* Form header */}
            <div className="px-8 py-5 border-b border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-base">📝</div>
              <div>
                <h3 className="font-semibold text-white text-sm">New Complaint</h3>
                <p className="text-xs text-slate-500">No login required · Processed instantly by AI</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {/* Complaint Text */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Describe Your Complaint <span className="text-orange-500">*</span>
                </label>
                <div className="relative">
                  <textarea
                    name="complaint_text"
                    value={form.complaint_text}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Please describe your complaint in detail. For example: 'The AC in coach B4 is not working and the coach is very dirty...'"
                    className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20 resize-none text-sm leading-relaxed transition-all"
                  />
                  <span className="absolute bottom-3 right-3 text-xs text-slate-600">{charCount} chars</span>
                </div>
              </div>

              {/* Optional fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: "train_number", label: "Train Number", placeholder: "e.g., 12301", icon: "🚂" },
                  { name: "coach_number", label: "Coach Number", placeholder: "e.g., B4, S3", icon: "🚃" },
                  { name: "pnr_number", label: "PNR Number", placeholder: "10-digit PNR", icon: "🎫" },
                ].map((f) => (
                  <div key={f.name}>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      {f.label} <span className="text-slate-600 text-xs font-normal">(optional)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">{f.icon}</span>
                      <input
                        type="text"
                        name={f.name}
                        value={form[f.name]}
                        onChange={handleChange}
                        placeholder={f.placeholder}
                        className="w-full bg-slate-800/60 border border-slate-700 rounded-xl pl-9 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20 text-sm transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                  <span>⚠️</span> {error}
                </div>
              )}

              {/* AI Notice */}
              <div className="bg-slate-800/40 rounded-xl p-4 flex items-start gap-3">
                <span className="text-2xl mt-0.5">🤖</span>
                <div>
                  <p className="text-slate-300 text-sm font-medium mb-1">AI Processing</p>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Your complaint will be instantly analyzed by our NLP model (TF-IDF + Naive Bayes) to classify the category, assign priority level, and route it to the appropriate department — all in under 1 second.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-sm shadow-lg shadow-orange-500/20"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI Processing...
                  </>
                ) : (
                  <>Submit Complaint — AI Will Classify Instantly 🚀</>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Feature pills */}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {["🔒 No Login Required", "⚡ Instant AI Classification", "📊 Priority Detection", "🔀 Auto Department Routing"].map((f) => (
            <span key={f} className="text-xs text-slate-500 bg-slate-800/60 border border-slate-700/50 rounded-full px-4 py-2">{f}</span>
          ))}
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
      `}</style>
    </div>
  );
}

function InfoCard({ label, value, mono, colorClass }) {
  return (
    <div className="bg-slate-800/60 rounded-xl p-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`font-semibold text-sm ${colorClass ? `${colorClass} border rounded-full px-2 py-0.5 inline-block text-xs` : "text-white"} ${mono ? "font-mono" : ""}`}>
        {value}
      </p>
    </div>
  );
}
