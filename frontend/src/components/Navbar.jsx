import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Sparkles, Coins } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    let cancelled = false;
    const syncUser = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
      } catch {
        // Ignore transient network errors; keep cached user
      }
    };

    syncUser();
    const onBalanceUpdate = (e) => {
      const nextBalance = e?.detail?.token_balance;
      setUser((prev) => {
        if (!prev && typeof nextBalance !== 'number') return prev;
        const updated = {
          ...(prev || {}),
          ...(typeof nextBalance === 'number' ? { token_balance: nextBalance } : {}),
        };
        localStorage.setItem('user', JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener('token-balance-updated', onBalanceUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener('token-balance-updated', onBalanceUpdate);
    };
  }, [token, location.pathname]);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/auth');
  };

  const handleOverviewClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const tokenBalance = user?.token_balance ?? 0;

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="w-full px-3 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-2">
        {/* Left: Brand Logo & Overview */}
        <div className="flex items-center gap-3 sm:gap-6 min-w-0 shrink-0">
          <button
            onClick={handleOverviewClick}
            className="text-lg sm:text-2xl font-serif font-bold tracking-tight text-teal-700 cursor-pointer text-left bg-transparent border-0 p-0 whitespace-nowrap shrink-0"
          >
            AgentResearch
          </button>
          <span className="h-5 w-px bg-gray-200 hidden sm:block"></span>
          <button
            onClick={handleOverviewClick}
            className={`text-sm font-medium transition cursor-pointer bg-transparent border-0 p-0 hidden sm:block whitespace-nowrap ${
              location.pathname === '/' ? 'text-teal-700 font-semibold' : 'text-gray-600 hover:text-teal-700'
            }`}
          >
            Overview
          </button>
        </div>

        {/* Right: Navigation & User Profile */}
        <div className="flex items-center gap-2 sm:gap-6 shrink-0">
          {token ? (
            <>
              <Link
                to="/workspace"
                className={`text-sm font-medium flex items-center gap-1.5 transition shrink-0 ${
                  location.pathname === '/workspace' ? 'text-teal-700 font-semibold' : 'text-gray-600 hover:text-teal-700'
                }`}
                title="Workspace"
              >
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span className="hidden sm:inline whitespace-nowrap">Workspace</span>
              </Link>
              <Link
                to="/dashboard"
                className={`text-sm font-medium flex items-center gap-1.5 transition shrink-0 ${
                  location.pathname === '/dashboard' ? 'text-teal-700 font-semibold' : 'text-gray-600 hover:text-teal-700'
                }`}
                title="Saved Reports"
              >
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                <span className="hidden sm:inline whitespace-nowrap">Saved Reports</span>
              </Link>

              {/* Token Balance Pill */}
              <Link
                to="/profile"
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold border transition whitespace-nowrap shrink-0 ${
                  tokenBalance < 100
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-teal-50 text-teal-800 border-teal-200'
                }`}
                title="Remaining research tokens"
              >
                <Coins className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {tokenBalance.toLocaleString()}
                  <span className="hidden sm:inline"> tokens</span>
                </span>
              </Link>

              <span className="h-5 w-px bg-gray-200 hidden sm:block"></span>

              {/* User Profile Pill */}
              <Link
                to="/profile"
                className="flex items-center gap-2 sm:gap-2.5 p-0.5 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-full bg-gray-50 border border-gray-200 hover:border-teal-500 transition shrink-0"
                title="View Researcher Profile"
              >
                <div className="w-7 h-7 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(user?.name)}
                </div>
                <span className="text-sm font-medium text-gray-800 max-w-[120px] truncate hidden md:block">
                  {user?.name || 'Researcher'}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-red-600 transition cursor-pointer shrink-0 p-1"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="text-xs sm:text-sm font-medium text-gray-700 hover:text-teal-700 transition whitespace-nowrap shrink-0"
              >
                Log in
              </Link>
              <Link
                to="/auth"
                className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider bg-teal-700 hover:bg-teal-800 text-white px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-md transition shadow-sm whitespace-nowrap shrink-0"
              >
                Get Access
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}