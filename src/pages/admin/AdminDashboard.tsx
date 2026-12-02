import { AlertTriangle, Cpu } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/src/context/AppContext';
import { summarizeLotSlots } from '@/src/services/parkingService';

export function AdminDashboard() {
  const { db } = useApp();

  const summary = useMemo(() => summarizeLotSlots(db.slots), [db.slots]);

  const bookingsToday = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    return db.bookings.filter(
      (b) => b.createdAt.slice(0, 10) === todayPrefix || b.startTime.slice(0, 10) === todayPrefix
    ).length;
  }, [db.bookings]);

  const dailyBookingsData = useMemo(() => {
    const map = new Map<string, { day: string; bookings: number; revenue: number }>();
    for (const b of db.bookings) {
      if (b.status === 'cancelled') continue;
      const dayKey = new Date(b.startTime).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      const prev = map.get(dayKey) || { day: dayKey, bookings: 0, revenue: 0 };
      prev.bookings += 1;
      prev.revenue = Math.round((prev.revenue + b.estimatedAmount) * 100) / 100;
      map.set(dayKey, prev);
    }
    return Array.from(map.values()).slice(-7);
  }, [db.bookings]);

  const utilizationByLot = useMemo(
    () =>
      db.lots.map((lot) => {
        const s = summarizeLotSlots(db.slots, lot.lotId);
        return {
          name: lot.name.split(' ').slice(0, 2).join(' '),
          Available: s.available,
          Reserved: s.reserved,
          Occupied: s.occupied,
          Maintenance: s.outOfService,
        };
      }),
    [db.lots, db.slots]
  );

  const maintenanceSlots = db.slots.filter((s) => s.status === 'out_of_service');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Operations Overview
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Facility capacity, booking trends, and simulated bay utilization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/parking"
            className="px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            Manage Slots & Lots
          </Link>
          <Link
            to="/admin/bookings-users"
            className="px-3.5 py-2 text-xs font-medium bg-white border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            Verify QR / Bookings
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Slots</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {summary.total}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Available</p>
          <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {summary.available}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Reserved</p>
          <p className="font-display text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {summary.reserved}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Occupied</p>
          <p className="font-display text-2xl font-bold text-slate-700 tabular-nums mt-1">
            {summary.occupied}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Today&apos;s Bookings</p>
          <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {bookingsToday}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Bookings by Day</h2>
            <p className="text-xs text-slate-500">Non-cancelled reservation volume</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyBookingsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="bookings" name="Bookings" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Slot Utilization by Location</h2>
            <p className="text-xs text-slate-500">Simulated bay status breakdown</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationByLot}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Available" stackId="a" fill="#16a34a" />
                <Bar dataKey="Reserved" stackId="a" fill="#d97706" />
                <Bar dataKey="Occupied" stackId="a" fill="#475569" />
                <Bar dataKey="Maintenance" stackId="a" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Alerts + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Operational Notices</h2>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <Cpu className="w-4 h-4 text-slate-700" />
              ESP32 Sensor Gateway Unavailable
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              No hardware endpoints connected. Manual status overrides in Locations & Slots govern
              bay states.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              {maintenanceSlots.length} Out-of-Service Bays
            </div>
            <p className="text-xs text-amber-800 leading-relaxed">
              {maintenanceSlots.length > 0
                ? `Slots flagged for maintenance: ${maintenanceSlots.map((s) => s.slotLabel).join(', ')}.`
                : 'All bays across active facilities are currently serviceable.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Bookings</h2>
            <Link to="/admin/bookings-users" className="text-xs font-medium text-slate-700 hover:text-slate-900">
              Manage all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Reference</th>
                  <th className="py-2.5 px-4 font-medium">Driver</th>
                  <th className="py-2.5 px-4 font-medium">Location / Slot</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {db.bookings.slice(0, 6).map((b) => (
                  <tr key={b.bookingId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                      {b.referenceCode}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{b.userName}</td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {b.lotName} · <span className="font-mono">{b.slotLabel}</span>
                    </td>
                    <td className="py-2.5 px-4 capitalize font-medium text-slate-700">
                      {b.status}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      ${b.estimatedAmount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
