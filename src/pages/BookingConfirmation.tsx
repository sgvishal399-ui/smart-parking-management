import { ArrowLeft, CheckCircle2, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';

export function BookingConfirmation() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { db } = useApp();

  const booking = db.bookings.find((b) => b.bookingId === bookingId);
  const lot = booking ? db.lots.find((l) => l.lotId === booking.lotId) : undefined;

  if (!booking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Booking confirmation not found
        </h1>
        <Link to="/my-bookings" className="text-sm font-medium text-slate-900 underline">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  // Non-sensitive validation payload only (no emails, passwords, or PII)
  const qrPayload = `https://smartpark.local/verify?ref=${encodeURIComponent(booking.referenceCode)}&lot=${encodeURIComponent(booking.lotId)}&slot=${encodeURIComponent(booking.slotLabel)}`;

  const formatDt = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between gap-4 no-print">
        <Link
          to="/my-bookings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          View All Bookings
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 hover:bg-slate-50 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print Pass
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8 print-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Reservation {booking.status.toUpperCase()}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              SmartPark Check-In Pass
            </h1>
            <p className="text-xs text-slate-500">
              Reference <span className="font-mono font-semibold text-slate-900">{booking.referenceCode}</span>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">Estimated Charge</p>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              ${booking.estimatedAmount.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <QRCodeSVG
              value={qrPayload}
              size={180}
              level="M"
              includeMargin={false}
              bgColor="#f8fafc"
              fgColor="#0f172a"
            />
            <p className="font-mono text-xs font-semibold text-slate-900">
              {booking.referenceCode}
            </p>
          </div>

          <div className="md:col-span-7 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">Location</p>
                <p className="font-semibold text-slate-900 mt-0.5">{booking.lotName}</p>
                {lot && <p className="text-xs text-slate-500 mt-0.5">{lot.address}</p>}
              </div>

              <div>
                <p className="text-xs text-slate-500">Assigned Slot</p>
                <p className="font-mono text-base font-bold text-slate-900 mt-0.5">
                  {booking.slotLabel}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Arrival Window</p>
                <p className="font-medium text-slate-900 tabular-nums mt-0.5">
                  {formatDt(booking.startTime)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Departure Window</p>
                <p className="font-medium text-slate-900 tabular-nums mt-0.5">
                  {formatDt(booking.endTime)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Vehicle Plate</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">
                  {booking.vehiclePlate}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Payment Method</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {booking.paymentMethod === 'pay_at_location'
                    ? 'Pay at Location'
                    : 'Simulated Hold (Demo)'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
          This QR code encodes a non-sensitive booking reference ({booking.referenceCode}) for gate
          or attendant verification and does not constitute proof of payment. Present this pass upon
          arrival.
        </div>
      </div>
    </div>
  );
}
