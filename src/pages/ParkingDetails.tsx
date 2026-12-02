import { ArrowLeft, ArrowRight, Clock, Info, MapPin, Shield } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FacilityImage } from '@/src/components/FacilityImage';
import { SlotGrid } from '@/src/components/SlotGrid';
import { useApp } from '@/src/context/AppContext';
import {
  formatSlotStatusLabel,
  formatSlotTypeLabel,
  summarizeLotSlots,
} from '@/src/services/parkingService';
import type { ParkingSlot } from '@/src/types/parking';

export function ParkingDetails() {
  const { lotId } = useParams<{ lotId: string }>();
  const { db } = useApp();
  const navigate = useNavigate();

  const lot = db.lots.find((l) => l.lotId === lotId);
  const lotSlots = useMemo(
    () => db.slots.filter((s) => s.lotId === lotId),
    [db.slots, lotId]
  );

  const floors = useMemo(
    () => ['All Floors', ...Array.from(new Set(lotSlots.map((s) => s.floor)))],
    [lotSlots]
  );

  const [selectedFloor, setSelectedFloor] = useState('All Floors');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);

  if (!lot) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Parking location not found
        </h1>
        <p className="text-sm text-slate-600">
          The requested facility does not exist or may have been removed.
        </p>
        <Link
          to="/find-parking"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg"
        >
          Browse All Locations
        </Link>
      </div>
    );
  }

  const stats = summarizeLotSlots(lotSlots);
  const visibleSlots =
    selectedFloor === 'All Floors'
      ? lotSlots
      : lotSlots.filter((s) => s.floor === selectedFloor);

  const handleProceedToBooking = () => {
    if (!selectedSlot) return;
    navigate(`/book/${lot.lotId}?slotId=${encodeURIComponent(selectedSlot.slotId)}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/find-parking"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Parking
      </Link>

      {/* Facility Header */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-slate-100">
          <FacilityImage
            src={lot.imageUrl}
            alt={lot.name}
            title={lot.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {lot.name}
              </h1>
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                ${lot.hourlyRate.toFixed(2)}/hr
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                {lot.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                {lot.openingHours}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              {lot.district} · {lot.amenities.join(' · ')} · Free cancellation up to{' '}
              {lot.cancellationPolicyMinutes} min before arrival
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Available</p>
              <p className="text-xl font-display font-bold text-emerald-700 tabular-nums">
                {stats.available}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Reserved</p>
              <p className="text-xl font-display font-bold text-amber-700 tabular-nums">
                {stats.reserved}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Occupied</p>
              <p className="text-xl font-display font-bold text-slate-700 tabular-nums">
                {stats.occupied}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Out of Service</p>
              <p className="text-xl font-display font-bold text-red-700 tabular-nums">
                {stats.outOfService}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Slot Grid + Rules / Booking Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Select an Available Parking Slot
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulated slot map · ESP32 bay sensor telemetry is currently offline
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto">
              {floors.map((floor) => (
                <button
                  key={floor}
                  type="button"
                  onClick={() => setSelectedFloor(floor)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedFloor === floor
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {floor}
                </button>
              ))}
            </div>
          </div>

          <SlotGrid
            slots={visibleSlots}
            selectedSlotId={selectedSlot?.slotId}
            onSelectSlot={setSelectedSlot}
            selectableOnlyAvailable={true}
          />
        </div>

        {/* Right Sticky Summary & Rules */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Reservation Summary
            </h2>

            {selectedSlot ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Selected Slot</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {selectedSlot.slotLabel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Floor / Type</span>
                    <span className="text-slate-900">
                      {selectedSlot.floor} · {formatSlotTypeLabel(selectedSlot.slotType)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Status</span>
                    <span className="text-emerald-700 font-medium">
                      {formatSlotStatusLabel(selectedSlot.status)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hourly Rate</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      ${lot.hourlyRate.toFixed(2)}/hr
                    </span>
                  </div>
                </div>

                {!lot.active ? (
                  <p className="text-xs text-red-700">
                    This facility is currently deactivated by an administrator.
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleProceedToBooking}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Continue to Booking
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                <p>
                  Choose any green <strong className="text-slate-900">Available</strong> bay on the
                  grid to pick your arrival window and calculate charges.
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-semibold text-slate-900">Facility Rules & Policy</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
              {lot.rules.map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
