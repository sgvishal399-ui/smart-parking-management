import { Edit3, Plus, Power, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { useApp } from '@/src/context/AppContext';
import { formatSlotStatusLabel, formatSlotTypeLabel, summarizeLotSlots } from '@/src/services/parkingService';
import type { ParkingLot, ParkingSlot, SlotStatus, SlotType } from '@/src/types/parking';

const DEFAULT_LOT_IMAGE = '/src/assets/images/lot_downtown_hub_1796191785385.jpg';

export function ManageParking() {
  const {
    db,
    upsertParkingLot,
    deleteParkingLot,
    upsertSlot,
    deleteSlot,
    setSlotStatus,
  } = useApp();

  const [selectedLotId, setSelectedLotId] = useState<string>(db.lots[0]?.lotId || '');
  const [lotFormOpen, setLotFormOpen] = useState(false);
  const [editingLot, setEditingLot] = useState<ParkingLot | null>(null);

  const [lotName, setLotName] = useState('');
  const [lotAddress, setLotAddress] = useState('');
  const [lotDistrict, setLotDistrict] = useState('');
  const [lotHours, setLotHours] = useState('24 Hours Daily');
  const [lotRate, setLotRate] = useState('4.00');
  const [lotCancelMin, setLotCancelMin] = useState('60');

  const [slotLabel, setSlotLabel] = useState('');
  const [slotFloor, setSlotFloor] = useState('Level 1');
  const [slotType, setSlotType] = useState<SlotType>('standard');
  const [slotSensorId, setSlotSensorId] = useState('');

  const [deleteLotTarget, setDeleteLotTarget] = useState<ParkingLot | null>(null);
  const [deleteSlotTarget, setDeleteSlotTarget] = useState<ParkingSlot | null>(null);

  const activeLot = db.lots.find((l) => l.lotId === selectedLotId) || db.lots[0];
  const lotSlots = useMemo(
    () => (activeLot ? db.slots.filter((s) => s.lotId === activeLot.lotId) : []),
    [activeLot, db.slots]
  );

  const openNewLotForm = () => {
    setEditingLot(null);
    setLotName('');
    setLotAddress('');
    setLotDistrict('Downtown Core');
    setLotHours('24 Hours Daily');
    setLotRate('4.00');
    setLotCancelMin('60');
    setLotFormOpen(true);
  };

  const openEditLotForm = (lot: ParkingLot) => {
    setEditingLot(lot);
    setLotName(lot.name);
    setLotAddress(lot.address);
    setLotDistrict(lot.district);
    setLotHours(lot.openingHours);
    setLotRate(lot.hourlyRate.toFixed(2));
    setLotCancelMin(String(lot.cancellationPolicyMinutes));
    setLotFormOpen(true);
  };

  const handleSaveLot = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = upsertParkingLot({
      lotId: editingLot?.lotId,
      name: lotName.trim(),
      address: lotAddress.trim(),
      district: lotDistrict.trim() || 'Downtown',
      latitude: editingLot?.latitude ?? 37.78,
      longitude: editingLot?.longitude ?? -122.41,
      openingHours: lotHours.trim(),
      hourlyRate: Math.max(0.5, Number(lotRate) || 4),
      active: editingLot ? editingLot.active : true,
      imageUrl: editingLot?.imageUrl || DEFAULT_LOT_IMAGE,
      rules: editingLot?.rules || [
        'Scan QR booking pass upon arrival.',
        'Respect assigned bay markings and facility speed limits.',
      ],
      amenities: editingLot?.amenities || ['Covered Bays', 'QR Check-In'],
      cancellationPolicyMinutes: Math.max(0, Number(lotCancelMin) || 60),
      totalFloors: editingLot?.totalFloors ?? 1,
    });
    setSelectedLotId(saved.lotId);
    setLotFormOpen(false);
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLot || !slotLabel.trim()) return;
    upsertSlot({
      lotId: activeLot.lotId,
      slotLabel: slotLabel.trim(),
      floor: slotFloor.trim() || 'Level 1',
      slotType,
      status: 'available',
      sensorId: slotSensorId.trim() || undefined,
    });
    setSlotLabel('');
    setSlotSensorId('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Manage Parking Locations & Slots
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Configure facilities, hourly pricing, operating hours, and manual bay overrides.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewLotForm}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Location
        </button>
      </div>

      {/* Add / Edit Lot Modal Form */}
      {lotFormOpen && (
        <form
          onSubmit={handleSaveLot}
          className="bg-white border border-slate-300 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingLot ? `Edit ${editingLot.name}` : 'Create Parking Location'}
            </h2>
            <button
              type="button"
              onClick={() => setLotFormOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Facility Name</label>
              <input
                type="text"
                required
                value={lotName}
                onChange={(e) => setLotName(e.target.value)}
                placeholder="Northgate Plaza Garage"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Street Address</label>
              <input
                type="text"
                required
                value={lotAddress}
                onChange={(e) => setLotAddress(e.target.value)}
                placeholder="100 Market Street"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">District</label>
              <input
                type="text"
                required
                value={lotDistrict}
                onChange={(e) => setLotDistrict(e.target.value)}
                placeholder="Downtown Core"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Opening Hours</label>
              <input
                type="text"
                required
                value={lotHours}
                onChange={(e) => setLotHours(e.target.value)}
                placeholder="24 Hours Daily"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Hourly Rate ($)</label>
              <input
                type="number"
                step="0.25"
                min="0.5"
                required
                value={lotRate}
                onChange={(e) => setLotRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Free Cancellation (min)
              </label>
              <input
                type="number"
                min="0"
                required
                value={lotCancelMin}
                onChange={(e) => setLotCancelMin(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLotFormOpen(false)}
              className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {editingLot ? 'Save Changes' : 'Create Location'}
            </button>
          </div>
        </form>
      )}

      {/* Lots Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Parking Facilities</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-medium">Facility</th>
                <th className="py-3 px-4 font-medium">Hours</th>
                <th className="py-3 px-4 font-medium">Rate</th>
                <th className="py-3 px-4 font-medium">Availability</th>
                <th className="py-3 px-4 font-medium">State</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {db.lots.map((lot) => {
                const s = summarizeLotSlots(db.slots, lot.lotId);
                const isSelected = activeLot?.lotId === lot.lotId;
                return (
                  <tr
                    key={lot.lotId}
                    className={isSelected ? 'bg-slate-50' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setSelectedLotId(lot.lotId)}
                        className="text-left font-semibold text-slate-900 hover:underline cursor-pointer"
                      >
                        {lot.name}
                      </button>
                      <p className="text-slate-500">{lot.address}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{lot.openingHours}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-900">
                      ${lot.hourlyRate.toFixed(2)}/hr
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {s.available} / {s.total} open
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-medium ${
                          lot.active ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {lot.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditLotForm(lot)}
                          title="Edit location"
                          className="p-1.5 border border-slate-200 rounded-md hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => upsertParkingLot({ ...lot, active: !lot.active })}
                          title={lot.active ? 'Deactivate location' : 'Activate location'}
                          className="p-1.5 border border-slate-200 rounded-md hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteLotTarget(lot)}
                          title="Delete location"
                          className="p-1.5 border border-red-200 rounded-md hover:bg-red-50 text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Lot Slots Management */}
      {activeLot && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Slots for {activeLot.name}
              </h2>
              <p className="text-xs text-slate-500">
                Manually set bay occupancy, mark out of service, or assign future ESP32 sensor IDs.
              </p>
            </div>
          </div>

          {/* Add Slot Inline Form */}
          <form
            onSubmit={handleAddSlot}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 p-4 rounded-lg border border-slate-200"
          >
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Slot Label</label>
              <input
                type="text"
                required
                value={slotLabel}
                onChange={(e) => setSlotLabel(e.target.value.toUpperCase())}
                placeholder="CG-L109"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Floor / Zone</label>
              <input
                type="text"
                required
                value={slotFloor}
                onChange={(e) => setSlotFloor(e.target.value)}
                placeholder="Level 1"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Bay Type</label>
              <select
                value={slotType}
                onChange={(e) => setSlotType(e.target.value as SlotType)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="standard">Standard</option>
                <option value="ev_charging">EV Charging</option>
                <option value="accessible">Accessible</option>
                <option value="compact">Compact</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sensor ID (Opt)
              </label>
              <input
                type="text"
                value={slotSensorId}
                onChange={(e) => setSlotSensorId(e.target.value)}
                placeholder="ESP32-01"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2 px-3 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                Add Slot
              </button>
            </div>
          </form>

          {/* Slots Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Label</th>
                  <th className="py-2.5 px-3 font-medium">Floor</th>
                  <th className="py-2.5 px-3 font-medium">Type</th>
                  <th className="py-2.5 px-3 font-medium">ESP32 Sensor ID</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Manual Override</th>
                  <th className="py-2.5 px-3 font-medium text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {lotSlots.map((slot) => (
                  <tr key={slot.slotId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                      {slot.slotLabel}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{slot.floor}</td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {formatSlotTypeLabel(slot.slotType)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">
                      {slot.sensorId || 'Unassigned'}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {formatSlotStatusLabel(slot.status)}
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        aria-label={`Set status for slot ${slot.slotLabel}`}
                        value={slot.status}
                        onChange={(e) => setSlotStatus(slot.slotId, e.target.value as SlotStatus)}
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md"
                      >
                        <option value="available">Available</option>
                        <option value="reserved">Reserved</option>
                        <option value="occupied">Occupied</option>
                        <option value="out_of_service">Out of Service</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteSlotTarget(slot)}
                        title="Delete slot"
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteLotTarget)}
        title="Delete Parking Location"
        description={
          deleteLotTarget
            ? `Permanently delete ${deleteLotTarget.name} and all of its configured slots? Existing booking records will remain in history.`
            : ''
        }
        confirmLabel="Delete Location"
        destructive={true}
        onConfirm={() => {
          if (deleteLotTarget) {
            deleteParkingLot(deleteLotTarget.lotId);
            setDeleteLotTarget(null);
          }
        }}
        onCancel={() => setDeleteLotTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteSlotTarget)}
        title="Remove Parking Slot"
        description={
          deleteSlotTarget
            ? `Remove slot ${deleteSlotTarget.slotLabel} from this facility?`
            : ''
        }
        confirmLabel="Remove Slot"
        destructive={true}
        onConfirm={() => {
          if (deleteSlotTarget) {
            deleteSlot(deleteSlotTarget.slotId);
            setDeleteSlotTarget(null);
          }
        }}
        onCancel={() => setDeleteSlotTarget(null)}
      />
    </div>
  );
}
