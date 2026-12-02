import { MapPin, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { summarizeLotSlots } from '@/src/services/parkingService';
import type { ParkingLot, ParkingSlot } from '@/src/types/parking';

interface MapSectionProps {
  lots: ParkingLot[];
  slots: ParkingSlot[];
}

export function MapSection({ lots, slots }: MapSectionProps) {
  const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-700" />
          <h2 className="text-base font-semibold text-slate-900">Location Coordinate Directory</h2>
        </div>
        <p className="text-xs text-slate-500">
          {googleMapsKey
            ? 'Google Maps Platform key detected'
            : 'Interactive coordinate view (Google Maps API key not configured)'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-slate-100 p-6 flex flex-col justify-between min-h-[280px] border-b lg:border-b-0 lg:border-r border-slate-200">
          <div className="space-y-2 max-w-lg">
            <p className="text-sm font-medium text-slate-900">
              City Parking Grid Overview
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Live embedded map tiles activate automatically when <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-slate-200">VITE_GOOGLE_MAPS_API_KEY</code> is supplied. Select any facility below to inspect floor layouts and reserve a bay.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lots.map((lot) => {
              const stats = summarizeLotSlots(slots, lot.lotId);
              return (
                <Link
                  key={lot.lotId}
                  to={`/parking/${lot.lotId}`}
                  className="bg-white border border-slate-200 rounded-lg p-3.5 hover:border-slate-900 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{lot.name}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {lot.latitude.toFixed(4)}, {lot.longitude.toFixed(4)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-emerald-700 whitespace-nowrap tabular-nums">
                    {stats.available} open
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 divide-y divide-slate-200">
          {lots.map((lot) => {
            const stats = summarizeLotSlots(slots, lot.lotId);
            return (
              <div key={lot.lotId} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-slate-900 truncate">{lot.name}</p>
                  <p className="text-xs text-slate-500 truncate">{lot.address}</p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    ${lot.hourlyRate.toFixed(2)}/hr · {stats.available} of {stats.total} slots open
                  </p>
                </div>
                <Link
                  to={`/parking/${lot.lotId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Select
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
