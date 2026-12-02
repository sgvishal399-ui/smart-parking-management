import { ArrowRight, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';
import { summarizeLotSlots } from '@/src/services/parkingService';

export function UserDashboard() {
  const { db, currentUser } = useApp();

  if (!currentUser) return null;

  const myBookings = db.bookings.filter((b) => b.userId === currentUser.userId);
  const upcoming = myBookings.filter((b) => b.status === 'upcoming');
  const active = myBookings.filter((b) => b.status === 'active');
  const completed = myBookings.filter((b) => b.status === 'completed');
  const nextPass = active[0] || upcoming[0];

  const activeLots = db.lots.filter((l) => l.active);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {currentUser.email} · Vehicle {currentUser.vehiclePlate || 'Not set'} · Simulated Demo Session
          </p>
        </div>

        <Link
          to="/find-parking"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Find Parking
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Active Sessions</p>
          <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {active.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Upcoming Bookings</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {upcoming.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Completed Trips</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {completed.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {myBookings.length}
          </p>
        </div>
      </div>

      {/* Active/Next Pass + Recent Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Next Check-In Pass
          </h2>

          {nextPass ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Reference</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {nextPass.referenceCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Facility</span>
                  <span className="font-medium text-slate-900">{nextPass.lotName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Slot</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {nextPass.slotLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Window</span>
                  <span className="text-slate-900 tabular-nums">
                    {new Date(nextPass.startTime).toLocaleDateString()} ·{' '}
                    {nextPass.durationHours}h
                  </span>
                </div>
              </div>

              <Link
                to={`/booking-confirmation/${nextPass.bookingId}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                <QrCode className="w-4 h-4" />
                Open QR Check-In Pass
              </Link>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-slate-600">
              <p>You have no active or upcoming reservations right now.</p>
              <Link
                to="/find-parking"
                className="inline-flex px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg"
              >
                Browse Open Locations
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">Recent Bookings</h2>
            <Link to="/my-bookings" className="text-xs font-medium text-slate-700 hover:text-slate-900">
              View all
            </Link>
          </div>

          {myBookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No booking history recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <tr>
                    <th className="py-3 px-4 font-medium">Ref</th>
                    <th className="py-3 px-4 font-medium">Location</th>
                    <th className="py-3 px-4 font-medium">Slot</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {myBookings.slice(0, 5).map((b) => (
                    <tr key={b.bookingId} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                        <Link to={`/booking-confirmation/${b.bookingId}`} className="hover:underline">
                          {b.referenceCode}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{b.lotName}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{b.slotLabel}</td>
                      <td className="py-3 px-4 capitalize text-xs font-medium text-slate-700">
                        {b.status}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        ${b.estimatedAmount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Availability Nearby */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Simulated Facility Availability
          </h2>
          <Link to="/find-parking" className="text-xs font-medium text-slate-700 hover:text-slate-900">
            Compare all
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeLots.map((lot) => {
            const stats = summarizeLotSlots(db.slots, lot.lotId);
            return (
              <Link
                key={lot.lotId}
                to={`/parking/${lot.lotId}`}
                className="p-4 rounded-lg border border-slate-200 hover:border-slate-900 transition-colors space-y-1.5"
              >
                <p className="text-sm font-semibold text-slate-900 truncate">{lot.name}</p>
                <p className="text-xs text-slate-500 truncate">{lot.district}</p>
                <div className="pt-2 flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-emerald-700">{stats.available} open</span>
                  <span className="font-mono text-slate-900">${lot.hourlyRate.toFixed(2)}/hr</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
