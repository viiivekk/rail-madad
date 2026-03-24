import { useState, useEffect } from "react";
import PassengerPortal from "./pages/PassengerPortal";
import StaffDashboard from "./pages/StaffDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import LoginPage from "./pages/LoginPage";
import TrackComplaint from "./pages/TrackComplaint";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppRouter() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState("home");

  useEffect(() => {
    if (user?.role === "admin") setCurrentPage("admin");
    else if (user?.role === "staff") setCurrentPage("staff");
  }, [user]);

  if (loading) return <LoadingScreen />;

  if (!user && currentPage === "login") return <LoginPage onBack={() => setCurrentPage("home")} />;
  if (!user && currentPage === "track") return <TrackComplaint onBack={() => setCurrentPage("home")} />;
  if (!user) return <PassengerPortal onLogin={() => setCurrentPage("login")} onTrack={() => setCurrentPage("track")} />;
  if (user.role === "admin") return <AdminDashboard />;
  if (user.role === "staff") return <StaffDashboard />;

  return <PassengerPortal onLogin={() => setCurrentPage("login")} onTrack={() => setCurrentPage("track")} />;
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 font-mono text-sm tracking-widest uppercase">Initializing Rail Madad</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
