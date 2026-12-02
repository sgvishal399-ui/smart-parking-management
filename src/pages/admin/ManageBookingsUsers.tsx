import { QrCode, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { useApp } from '@/src/context/AppContext';
import type { Booking, BookingStatus, UserRole } from '@/src/types/parking';

export function ManageBookingsUsers() {
  const {
    db,
    currentUser,
    setBookingStatus,
    cancelBooking,
    updateUser,
    updateConfig,
    resetDemoData,
    showToast,
  } = useApp();

  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [qrInput, setQrInput] = useState('');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return db.bookings
      .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
      .filter((b) => {
        if (!q) return true;
        return `${b.referenceCode} ${b.userName} ${b.userEmail} ${b.lotName} ${b.slotLabel} ${b.vehiclePlate}`
          .toLowerCase()
          .includes(q);
      });
  }, [bookingSearch, db.bookings, statusFilter]);

  const matchedQrBooking = useMemo(() => {
    const trimmed = qrInput.trim().toUpperCase();
    if (!trimmed) return null;
    // Extract ref= if full QR URL was pasted
    const refMatch = trimmed.match(/REF=([^&]+)/);
    const code = refMatch ? decodeURIComponent(refMatch[1]) : trimmed;
    return db.bookings.find((b) => b.referenceCode.toUpperCase() === code) || null;
  }, [db.bookings, qrInput]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Manage Bookings, Users & Policy
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Validate QR check-in passes, update booking statuses, manage user permissions, and reset
          demo data.
        </p>
      </div>

      {/* QR Pass Verifier */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <QrCode className="w-4 h-4 text-slate-700" />
          <h2 className="text-sm font-semibold text-slate-900">Gate QR Reference Check-In</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Enter booking reference (e.g. SP-2026-4812) or paste QR URL..."
            className="flex-1 px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        {qrInput.trim() && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            {matchedQrBooking ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">
                    Valid Reference: {matchedQrBooking.referenceCode} ({matchedQrBooking.status})
                  </p>
                  <p className="text-slate-600">
                    {matchedQrBooking.userName} · {matchedQrBooking.lotName} · Slot{' '}
                    <span className="font-mono font-semibold">{matchedQrBooking.slotLabel}</span> ·
                    Plate <span className="font-mono">{matchedQrBooking.vehiclePlate}</span>
                  </p>
                </div>

                {matchedQrBooking.status === 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => setBookingStatus(matchedQrBooking.bookingId, 'active')}
                    className="px-3.5 py-2 bg-emerald-700 text-white font-medium rounded-lg hover:bg-emerald-800 whitespace-nowrap cursor-pointer"
                  >
                    Check In Vehicle
                  </button>
                )}
              </div>
            ) : (
              <p className="text-red-700 font-medium">
                No booking record matches &ldquo;{qrInput.trim()}&rdquo;.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bookings Management Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">All Bookings</h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search bookings..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="all">All statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium">Reference</th>
                <th className="py-3 px-4 font-medium">Driver & Plate</th>
                <th className="py-3 px-4 font-medium">Location / Slot</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBookings.map((b) => (
                <tr key={b.bookingId} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                    {b.referenceCode}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{b.userName}</p>
                    <p className="font-mono text-slate-500">{b.vehiclePlate}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-slate-900">{b.lotName}</p>
                    <p className="font-mono text-slate-500">{b.slotLabel}</p>
                  </td>
                  <td className="py-3 px-4 capitalize font-medium text-slate-800">{b.status}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                    ${b.estimatedAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === 'upcoming' && (
                        <button
                          type="button"
                          onClick={() => setBookingStatus(b.bookingId, 'active')}
                          className="px-2.5 py-1 bg-slate-900 text-white rounded hover:bg-slate-800 cursor-pointer"
                        >
                          Check In
                        </button>
                      )}
                      {b.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => setBookingStatus(b.bookingId, 'completed')}
                          className="px-2.5 py-1 bg-emerald-700 text-white rounded hover:bg-emerald-800 cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      {(b.status === 'upcoming' || b.status === 'active') && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="px-2.5 py-1 border border-red-200 text-red-700 rounded hover:bg-red-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Accounts */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Registered User Accounts</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Plate</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {db.users.map((u) => {
                const isSelf = currentUser?.userId === u.userId;
                return (
                  <tr key={u.userId} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {u.vehiclePlate || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        disabled={isSelf}
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        onChange={(e) => updateUser(u.userId, { role: e.target.value as UserRole })}
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded disabled:opacity-50"
                      >
                        <option value="driver">Driver</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => updateUser(u.userId, { active: !u.active })}
                        className={`px-2.5 py-1 rounded border text-xs font-medium disabled:opacity-50 cursor-pointer ${
                          u.active
                            ? 'border-emerald-200 text-emerald-700 bg-emerald-50/50'
                            : 'border-red-200 text-red-700 bg-red-50/50'
                        }`}
                      >
                        {u.active ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Policy & Reset */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">
            Cancellation Policy & Demo Reset
          </h2>
          <p className="text-xs text-slate-600">
            Default free cancellation cutoff:{' '}
            <span className="font-mono font-semibold tabular-nums">
              {db.config.defaultCancellationPolicyMinutes} minutes
            </span>{' '}
            before arrival.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Default cancellation window"
            value={db.config.defaultCancellationPolicyMinutes}
            onChange={(e) =>
              updateConfig({ defaultCancellationPolicyMinutes: Number(e.target.value) })
            }
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value={15}>15 min cutoff</option>
            <option value={30}>30 min cutoff</option>
            <option value={60}>60 min cutoff</option>
            <option value={120}>120 min cutoff</option>
          </select>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Admin Override: Cancel Booking"
        description={
          cancelTarget
            ? `Cancel booking ${cancelTarget.referenceCode} for ${cancelTarget.userName}? Slot ${cancelTarget.slotLabel} will be released immediately.`
            : ''
        }
        confirmLabel="Cancel Booking"
        destructive={true}
        onConfirm={async () => {
          if (cancelTarget) {
            try {
              await cancelBooking(cancelTarget.bookingId, true);
            } catch (err) {
              showToast('error', err instanceof Error ? err.message : 'Unable to cancel');
            } finally {
              setCancelTarget(null);
            }
          }
        }}
        onCancel={() => setCancelTarget(null)}
      />

      <ConfirmDialog
        open={resetOpen}
        title="Restore Default Demo Data"
        description="Reset all parking lots, slots, bookings, and demo accounts back to the initial seed dataset?"
        confirmLabel="Reset Database"
        destructive={true}
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
