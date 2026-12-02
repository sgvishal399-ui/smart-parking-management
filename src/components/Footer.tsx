import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-lg font-bold text-white tracking-tight">SmartPark</p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Urban parking reservation and facility management platform. Currently operating in
              Simulated Demo Mode; physical ESP32 and IR bay sensor streams are marked unavailable
              until hardware endpoints are connected.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold text-slate-400 tracking-wide">Driver Portal</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/find-parking" className="hover:text-white transition-colors">
                  Find Parking
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Driver Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-white transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-400 tracking-wide">Operations & Architecture</p>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/admin" className="text-slate-300 hover:text-white transition-colors">
                  Administrator Console
                </Link>
              </li>
              <li>Data Store: Local Simulated Persistence</li>
              <li>Hardware Readiness: ESP32 / IR Sensor Schema Ready</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 SmartPark Management System. All rights reserved.</p>
          <p>QR passes represent a booking reference and require check-in validation.</p>
        </div>
      </div>
    </footer>
  );
}
