import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

// The "traffic cop": decides which page to show.
//   checking saved login -> loading screen
//   not logged in        -> login / register page
//   admin (or no roles)  -> dashboard
//   normal user          -> own profile
export default function App() {
  const { user, loading, canManageUsers } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading...</div>
    );
  }
  if (!user) return <AuthPage />;
  return canManageUsers ? <Dashboard /> : <Profile />;
}
