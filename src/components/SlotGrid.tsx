import { Accessibility, Car, CheckCircle2, Clock, Wrench, Zap } from 'lucide-react';
import { formatSlotStatusLabel, formatSlotTypeLabel } from '@/src/services/parkingService';
import type { ParkingSlot, SlotStatus } from '@/src/types/parking';

interface SlotGridProps {
  slots: ParkingSlot[];
  selectedSlotId?: string | null;
  onSelectSlot?: (slot: ParkingSlot) => void;
  selectableOnlyAvailable?: boolean;
}

const STATUS_STYLE: Record<
  SlotStatus,
  { container: string; text: string; icon: typeof CheckCircle2 }
> = {
  available: {
    container: 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-600 text-slate-900',
    text: 'text-emerald-800',
    icon: CheckCircle2,
  },
  reserved: {
    container: 'bg-amber-50/70 border-amber-300 text-slate-900',
    text: 'text-amber-800',
    icon: Clock,
  },
  occupied: {
    container: 'bg-slate-100 border-slate-300 text-slate-700',
    text: 'text-slate-700',
    icon: Car,
  },
  out_of_service: {
    container: 'bg-red-50/60 border-red-200 text-slate-700',
    text: 'text-red-700',
    icon: Wrench,
  },
};

export function SlotGrid({
  slots,
  selectedSlotId,
  onSelectSlot,
  selectableOnlyAvailable = true,
}: SlotGridProps) {
  if (slots.length === 0) {
    return (
      <div className="border border-slate-200 rounded-xl bg-white p-8 text-center text-sm text-slate-600">
        No parking slots configured for this floor or filter.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {slots.map((slot) => {
          const style = STATUS_STYLE[slot.status];
          const StatusIcon = style.icon;
          const isSelected = selectedSlotId === slot.slotId;
          const isSelectable = !selectableOnlyAvailable || slot.status === 'available';

          return (
            <button
              key={slot.slotId}
              type="button"
              disabled={!isSelectable || !onSelectSlot}
              onClick={() => onSelectSlot && isSelectable && onSelectSlot(slot)}
              aria-pressed={isSelected}
              aria-label={`Slot ${slot.slotLabel}, ${formatSlotTypeLabel(slot.slotType)}, ${formatSlotStatusLabel(slot.status)}`}
              className={`text-left p-3.5 rounded-xl border transition-all min-h-[96px] flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                style.container
              } ${
                isSelected
                  ? 'ring-2 ring-slate-900 border-slate-900 bg-white'
                  : ''
              } ${
                isSelectable && onSelectSlot
                  ? 'cursor-pointer'
                  : 'cursor-not-allowed opacity-85'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {slot.slotLabel}
                </span>
                {slot.slotType === 'ev_charging' && (
                  <Zap className="w-4 h-4 text-emerald-700 shrink-0" aria-label="EV Charging" />
                )}
                {slot.slotType === 'accessible' && (
                  <Accessibility className="w-4 h-4 text-slate-700 shrink-0" aria-label="Accessible Bay" />
                )}
              </div>

              <div className="space-y-1">
                <div className={`flex items-center gap-1.5 text-xs font-medium ${style.text}`}>
                  <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{formatSlotStatusLabel(slot.status)}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {slot.floor} · {formatSlotTypeLabel(slot.slotType)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
