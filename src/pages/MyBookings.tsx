import { QrCode, Search, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { useApp } from '@/src/context/AppContext';
import { canCancelBooking } from '@/src/services/parkingService';
import type { Booking, BookingStatus } from '@/src/types/parking';

const TABS: { key: 'all' | BookingStatus; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'all', label: 'All' },
];

export function MyBookings() {
  const { db, currentUser, cancelBooking, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | BookingStatus>('upcoming');
  const [search, setSearch] = useState('');
  const [pendingCancel, setPendingCancel] = useState<Booking | null>(null);

  const userBookings = useMemo(() => {
    if (!currentUser) return [];
    const q = search.trim().toLowerCase();
    return db.bookings
      .filter((b) => b.userId === currentUser.userId)
      .filter((b) => (activeTab === 'all' ? true : b.status === activeTab))
      .filter((b) => {
        if (!q) return true;
        return `${b.referenceCode} ${b.lotName} ${b.slotLabel} ${b.vehiclePlate}`
          .toLowerCase()
          .includes(q);
      });
  }, [activeTab, currentUser, db.bookings, search]);

  const handleConfirmCancel = async () => {
    if (!pendingCancel) return;
    try {
      await cancelBooking(pendingCancel.bookingId, false);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setPendingCancel(null);
    }
  };

  const formatDt = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            My Bookings
          </h1>
          <p className="text-sm text-slate-600">
            Access QR check-in passes, track active parking windows, or cancel eligible bookings.
          </p>
        </div>

        <Link
          to="/find-parking"
          className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Book New Slot
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ref, lot, or plate..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Bookings List */}
      {userBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            No {activeTab === 'all' ? '' : activeTab} bookings found
          </p>
          <p className="text-sm text-slate-600">
            Reserve an open bay at any active facility to receive an instant QR check-in pass.
          </p>
          <div className="pt-2">
            <Link
              to="/find-parking"
              className="inline-flex px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              Find Parking
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {userBookings.map((booking) => {
            const lot = db.lots.find((l) => l.lotId === booking.lotId);
            const cancelPolicy = canCancelBooking(booking, lot);

            return (
              <div
                key={booking.bookingId}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono font-semibold text-slate-900">
                      {booking.referenceCode}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className={`font-semibold capitalize ${
                        booking.status === 'upcoming'
                          ? 'text-emerald-700'
                          : booking.status === 'active'
                            ? 'text-slate-900'
                            : booking.status === 'cancelled'
                              ? 'text-red-700'
                              : 'text-slate-600'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-slate-600">{booking.vehiclePlate}</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {booking.lotName} — Slot {booking.slotLabel}
                  </h2>

                  <p className="text-xs text-slate-600 tabular-nums">
                    {formatDt(booking.startTime)} to {formatDt(booking.endTime)} (
                    {booking.durationHours.toFixed(1)} hrs)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  <div className="mr-2 text-left lg:text-right">
                    <p className="text-xs text-slate-500">Estimated Amount</p>
                    <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      ${booking.estimatedAmount.toFixed(2)}
                    </p>
                  </div>

                  <Link
                    to={`/booking-confirmation/${booking.bookingId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    View QR Pass
                  </Link>

                  {booking.status === 'upcoming' && (
                    <button
                      type="button"
                      disabled={!cancelPolicy.allowed}
                      title={cancelPolicy.reason || 'Cancel reservation'}
                      onClick={() => setPendingCancel(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel Parking Reservation"
        description={
          pendingCancel
            ? `Cancel booking ${pendingCancel.referenceCode} for slot ${pendingCancel.slotLabel} at ${pendingCancel.lotName}? Slot availability will be released immediately.`
            : ''
        }
        confirmLabel="Cancel Reservation"
        destructive={true}
        onConfirm={handleConfirmCancel}
        onCancel={() => setPendingCancel(null)}
      />
    </div>
  );
}
