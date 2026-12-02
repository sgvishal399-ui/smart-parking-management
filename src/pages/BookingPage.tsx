import { AlertCircle, ArrowLeft, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';
import {
  calculateDurationHours,
  calculateEstimatedAmount,
  formatSlotTypeLabel,
  hasOverlappingBooking,
} from '@/src/services/parkingService';
import type { PaymentMethod } from '@/src/types/parking';

function defaultStartLocal(): string {
  const d = new Date('2026-12-02T09:00:00');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaultEndLocal(): string {
  const d = new Date('2026-12-02T12:00:00');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function BookingPage() {
  const { lotId } = useParams<{ lotId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { db, currentUser, createBooking } = useApp();

  const lot = db.lots.find((l) => l.lotId === lotId);
  const availableSlots = useMemo(
    () => db.slots.filter((s) => s.lotId === lotId && s.status === 'available'),
    [db.slots, lotId]
  );

  const initialSlotId = searchParams.get('slotId') || availableSlots[0]?.slotId || '';

  const [slotId, setSlotId] = useState(initialSlotId);
  const [vehiclePlate, setVehiclePlate] = useState(currentUser?.vehiclePlate || 'CA-7SPK-402');
  const [startTime, setStartTime] = useState(defaultStartLocal);
  const [endTime, setEndTime] = useState(defaultEndLocal);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_at_location');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!lot) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Facility not found</h1>
        <Link to="/find-parking" className="text-sm font-medium text-slate-900 underline">
          Return to Find Parking
        </Link>
      </div>
    );
  }

  const selectedSlot = db.slots.find((s) => s.slotId === slotId);
  const durationHours = calculateDurationHours(startTime, endTime);
  const estimatedAmount = calculateEstimatedAmount(lot.hourlyRate, durationHours);
  const overlapDetected =
    Boolean(slotId) &&
    durationHours > 0 &&
    hasOverlappingBooking(db.bookings, slotId, startTime, endTime);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!slotId) {
      setError('Please select an available parking slot.');
      return;
    }
    if (durationHours < 0.5) {
      setError('End time must be at least 30 minutes after start time.');
      return;
    }
    if (overlapDetected) {
      setError('This slot already has an overlapping booking during your chosen time window.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        lotId: lot.lotId,
        slotId,
        vehiclePlate,
        startTime,
        endTime,
        paymentMethod,
      });
      navigate(`/booking-confirmation/${booking.bookingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to={`/parking/${lot.lotId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to {lot.name}
      </Link>

      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
          Confirm Your Reservation
        </h1>
        <p className="text-sm text-slate-600">
          Review your slot, arrival window, and estimated charges before locking in your bay.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="booking-slot" className="block text-xs font-medium text-slate-700 mb-1">
                Parking Slot
              </label>
              <select
                id="booking-slot"
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                {availableSlots.length === 0 && (
                  <option value="">No available slots at this facility</option>
                )}
                {availableSlots.map((s) => (
                  <option key={s.slotId} value={s.slotId}>
                    {s.slotLabel} — {s.floor} ({formatSlotTypeLabel(s.slotType)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="booking-plate" className="block text-xs font-medium text-slate-700 mb-1">
                Vehicle License Plate
              </label>
              <input
                id="booking-plate"
                type="text"
                required
                minLength={3}
                maxLength={16}
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                placeholder="e.g. CA-7SPK-402"
                className="w-full px-3 py-2.5 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-start" className="block text-xs font-medium text-slate-700 mb-1">
                  Start Date & Time
                </label>
                <input
                  id="booking-start"
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label htmlFor="booking-end" className="block text-xs font-medium text-slate-700 mb-1">
                  End Date & Time
                </label>
                <input
                  id="booking-end"
                  type="datetime-local"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            {overlapDetected && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Selected slot already has an overlapping reservation in this window. Choose a
                different bay or adjust your times.
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-medium text-slate-700">
                Payment Option (Demo Mode — No Real Card Collected)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pay_at_location')}
                  className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    paymentMethod === 'pay_at_location'
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">Pay at Location</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Settle charges at the exit kiosk or attendant booth.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('simulated_card')}
                  className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    paymentMethod === 'simulated_card'
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4" />
                    Simulated Hold
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mock authorization for demo testing; no card details stored.
                  </p>
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || availableSlots.length === 0 || overlapDetected}
            className="w-full py-3 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting ? 'Confirming Reservation...' : 'Confirm Booking & Generate QR Pass'}
          </button>
        </form>

        {/* Pricing Calculation Card */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900">Charge Breakdown</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Facility</span>
              <span className="font-medium text-slate-900">{lot.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Slot</span>
              <span className="font-mono font-semibold text-slate-900">
                {selectedSlot ? `${selectedSlot.slotLabel} (${selectedSlot.floor})` : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Hourly Rate</span>
              <span className="font-mono tabular-nums text-slate-900">
                ${lot.hourlyRate.toFixed(2)}/hr
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Duration</span>
              <span className="font-mono tabular-nums text-slate-900">
                {durationHours > 0 ? `${durationHours.toFixed(2)} hrs` : 'Invalid range'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-900">Estimated Total</span>
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              ${estimatedAmount.toFixed(2)}
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Double-Booking & Policy Check
            </div>
            <p className="leading-relaxed">
              Free cancellation applies up to {lot.cancellationPolicyMinutes} minutes before your
              scheduled start time.
            </p>
            <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {overlapDetected ? 'Window conflict detected' : 'Slot window verified clear'}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
