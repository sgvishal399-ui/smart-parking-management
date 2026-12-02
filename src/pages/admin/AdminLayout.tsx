import { BarChart3, Building2, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';

export function AdminLayout() {
  const { currentUser } = useApp();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-slate-900 text-white'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="px-2 pb-3 border-b border-slate-200">
            <p className="text-xs text-slate-500">Administrator Console</p>
            <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
              {currentUser?.name}
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto" aria-label="Admin navigation">
            <NavLink to="/admin" end className={linkClass}>
              <BarChart3 className="w-4 h-4 shrink-0" />
              Overview & Analytics
            </NavLink>
            <NavLink to="/admin/parking" className={linkClass}>
              <Building2 className="w-4 h-4 shrink-0" />
              Locations & Slots
            </NavLink>
            <NavLink to="/admin/bookings-users" className={linkClass}>
              <Users className="w-4 h-4 shrink-0" />
              Bookings & Users
            </NavLink>
          </nav>

          <div className="px-3 py-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-800">Telemetry Source</p>
            <p>Simulated Browser Store (ESP32 sensors disconnected)</p>
          </div>
        </aside>

        <div className="lg:col-span-9 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
