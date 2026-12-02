import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';

export function Navbar() {
  const { currentUser, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
      isActive
        ? 'text-slate-900 border-slate-900'
        : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
    }`;

  const handlePrimaryAction = () => {
    if (currentUser) {
      signOut();
      navigate('/');
    } else {
      navigate('/login');
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
        >
          SmartPark
        </Link>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          <NavLink to="/find-parking" className={navLinkClass}>
            Find Parking
          </NavLink>
          <NavLink to="/my-bookings" className={navLinkClass}>
            My Bookings
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
          {currentUser?.role === 'admin' ? (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Console
            </NavLink>
          ) : (
            <NavLink to="/signup" className={navLinkClass}>
              Create Account
            </NavLink>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {currentUser ? 'Sign Out' : 'Sign In'}
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <NavLink
            to="/find-parking"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-3 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Find Parking
          </NavLink>
          <NavLink
            to="/my-bookings"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-3 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            My Bookings
          </NavLink>
          <NavLink
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-3 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Dashboard
          </NavLink>
          {currentUser?.role === 'admin' ? (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-3 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Admin Console
            </NavLink>
          ) : (
            <NavLink
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-3 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Create Account
            </NavLink>
          )}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {currentUser ? `Sign Out (${currentUser.name})` : 'Sign In'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
