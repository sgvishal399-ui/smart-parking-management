import {
  INITIAL_BOOKINGS,
  INITIAL_LOTS,
  INITIAL_SLOTS,
  INITIAL_SYSTEM_CONFIG,
  INITIAL_USERS,
} from '@/src/data/seedData';
import type {
  Booking,
  BookingStatus,
  LotAvailabilitySummary,
  ParkingLot,
  ParkingSlot,
  PaymentMethod,
  SlotStatus,
  SlotType,
  SystemConfig,
  UserAccount,
  UserRole,
} from '@/src/types/parking';

const STORAGE_KEY = 'smartpark_demo_db_v1';
const AUTH_SESSION_KEY = 'smartpark_demo_session_v1';

export interface SmartParkDatabase {
  users: UserAccount[];
  lots: ParkingLot[];
  slots: ParkingSlot[];
  bookings: Booking[];
  config: SystemConfig;
}

function cloneSeed(): SmartParkDatabase {
  return {
    users: structuredClone(INITIAL_USERS),
    lots: structuredClone(INITIAL_LOTS),
    slots: structuredClone(INITIAL_SLOTS),
    bookings: structuredClone(INITIAL_BOOKINGS),
    config: structuredClone(INITIAL_SYSTEM_CONFIG),
  };
}

export function loadDatabase(): SmartParkDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = cloneSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SmartParkDatabase;
    if (!parsed.lots || !parsed.slots || !parsed.bookings || !parsed.users) {
      const seed = cloneSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return cloneSeed();
  }
}

export function saveDatabase(db: SmartParkDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDatabase(): SmartParkDatabase {
  const seed = cloneSeed();
  saveDatabase(seed);
  return seed;
}

export function getStoredSessionUserId(): string | null {
  try {
    return localStorage.getItem(AUTH_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setStoredSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(AUTH_SESSION_KEY, userId);
    } else {
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function summarizeLotSlots(slots: ParkingSlot[], lotId?: string): LotAvailabilitySummary {
  const filtered = lotId ? slots.filter((s) => s.lotId === lotId) : slots;
  return filtered.reduce<LotAvailabilitySummary>(
    (acc, slot) => {
      acc.total += 1;
      if (slot.status === 'available') acc.available += 1;
      else if (slot.status === 'reserved') acc.reserved += 1;
      else if (slot.status === 'occupied') acc.occupied += 1;
      else if (slot.status === 'out_of_service') acc.outOfService += 1;
      return acc;
    },
    { total: 0, available: 0, reserved: 0, occupied: 0, outOfService: 0 }
  );
}

export function calculateDurationHours(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  const hours = (end - start) / (1000 * 60 * 60);
  return Math.round(hours * 100) / 100;
}

export function calculateEstimatedAmount(hourlyRate: number, durationHours: number): number {
  return Math.round(hourlyRate * durationHours * 100) / 100;
}

export function hasOverlappingBooking(
  bookings: Booking[],
  slotId: string,
  startIso: string,
  endIso: string,
  excludeBookingId?: string
): boolean {
  const reqStart = new Date(startIso).getTime();
  const reqEnd = new Date(endIso).getTime();
  return bookings.some((b) => {
    if (b.slotId !== slotId) return false;
    if (excludeBookingId && b.bookingId === excludeBookingId) return false;
    if (b.status === 'cancelled' || b.status === 'completed') return false;
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return reqStart < bEnd && reqEnd > bStart;
  });
}

export function generateReferenceCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SP-2026-${num}`;
}

export interface CreateBookingInput {
  user: UserAccount;
  lotId: string;
  slotId: string;
  vehiclePlate: string;
  startTime: string;
  endTime: string;
  paymentMethod: PaymentMethod;
}

export function createBookingTransaction(
  db: SmartParkDatabase,
  input: CreateBookingInput
): { db: SmartParkDatabase; booking: Booking } {
  const lot = db.lots.find((l) => l.lotId === input.lotId);
  if (!lot || !lot.active) {
    throw new Error('Selected parking location is unavailable or inactive.');
  }

  const slot = db.slots.find((s) => s.slotId === input.slotId && s.lotId === input.lotId);
  if (!slot) {
    throw new Error('Selected parking slot was not found.');
  }

  if (slot.status === 'out_of_service') {
    throw new Error(`Slot ${slot.slotLabel} is currently out of service.`);
  }

  if (slot.status === 'occupied') {
    throw new Error(`Slot ${slot.slotLabel} is currently occupied.`);
  }

  const startMs = new Date(input.startTime).getTime();
  const endMs = new Date(input.endTime).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    throw new Error('End time must be after start time.');
  }

  const durationHours = calculateDurationHours(input.startTime, input.endTime);
  if (durationHours < 0.5) {
    throw new Error('Minimum booking duration is 30 minutes.');
  }
  if (durationHours > 72) {
    throw new Error('Maximum single reservation duration is 72 hours.');
  }

  const trimmedPlate = input.vehiclePlate.trim().toUpperCase();
  if (trimmedPlate.length < 3 || trimmedPlate.length > 16) {
    throw new Error('Please enter a valid vehicle plate number (3–16 characters).');
  }

  // Re-read latest state before writing to guard against concurrent tab double-booking
  const freshDb = loadDatabase();
  const freshSlot = freshDb.slots.find((s) => s.slotId === input.slotId);
  if (!freshSlot || freshSlot.status === 'out_of_service' || freshSlot.status === 'occupied') {
    throw new Error('Slot availability changed. Please pick another available slot.');
  }

  if (hasOverlappingBooking(freshDb.bookings, input.slotId, input.startTime, input.endTime)) {
    throw new Error(
      `Double-booking prevented: ${freshSlot.slotLabel} already has a reservation overlapping this time window.`
    );
  }

  const estimatedAmount = calculateEstimatedAmount(lot.hourlyRate, durationHours);
  const nowIso = new Date().toISOString();
  const booking: Booking = {
    bookingId: `bk_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    referenceCode: generateReferenceCode(),
    userId: input.user.userId,
    userName: input.user.name,
    userEmail: input.user.email,
    lotId: lot.lotId,
    lotName: lot.name,
    slotId: slot.slotId,
    slotLabel: slot.slotLabel,
    vehiclePlate: trimmedPlate,
    startTime: new Date(input.startTime).toISOString(),
    endTime: new Date(input.endTime).toISOString(),
    durationHours,
    hourlyRate: lot.hourlyRate,
    estimatedAmount,
    paymentMethod: input.paymentMethod,
    status: 'upcoming',
    createdAt: nowIso,
  };

  const nextDb: SmartParkDatabase = {
    ...freshDb,
    bookings: [booking, ...freshDb.bookings],
    slots: freshDb.slots.map((s) =>
      s.slotId === slot.slotId ? { ...s, status: 'reserved', updatedAt: nowIso } : s
    ),
  };

  saveDatabase(nextDb);
  return { db: nextDb, booking };
}

export function canCancelBooking(booking: Booking, lot?: ParkingLot): { allowed: boolean; reason?: string } {
  if (booking.status === 'cancelled') {
    return { allowed: false, reason: 'This booking is already cancelled.' };
  }
  if (booking.status === 'completed') {
    return { allowed: false, reason: 'Completed bookings cannot be cancelled.' };
  }
  if (booking.status === 'active') {
    return { allowed: false, reason: 'Active check-in sessions must be closed by an attendant or admin.' };
  }
  const policyMinutes = lot?.cancellationPolicyMinutes ?? 60;
  const startMs = new Date(booking.startTime).getTime();
  const nowMs = Date.now();
  const diffMinutes = (startMs - nowMs) / (1000 * 60);
  if (diffMinutes < policyMinutes && startMs > nowMs) {
    return {
      allowed: false,
      reason: `Free cancellation closes ${policyMinutes} minutes before start time.`,
    };
  }
  return { allowed: true };
}

export function cancelBookingTransaction(
  db: SmartParkDatabase,
  bookingId: string,
  byAdmin = false
): SmartParkDatabase {
  const booking = db.bookings.find((b) => b.bookingId === bookingId);
  if (!booking) throw new Error('Booking not found.');

  const lot = db.lots.find((l) => l.lotId === booking.lotId);
  if (!byAdmin) {
    const check = canCancelBooking(booking, lot);
    if (!check.allowed) {
      throw new Error(check.reason || 'Cancellation is not allowed for this booking.');
    }
  }

  const nowIso = new Date().toISOString();
  const updatedBookings = db.bookings.map((b) =>
    b.bookingId === bookingId
      ? { ...b, status: 'cancelled' as BookingStatus, cancelledAt: nowIso }
      : b
  );

  // Release slot back to available if no other upcoming/active booking occupies it
  const hasOtherReservation = updatedBookings.some(
    (b) =>
      b.slotId === booking.slotId &&
      b.bookingId !== bookingId &&
      (b.status === 'upcoming' || b.status === 'active')
  );

  const updatedSlots = db.slots.map((s) => {
    if (s.slotId !== booking.slotId) return s;
    if (s.status === 'out_of_service') return s;
    return {
      ...s,
      status: hasOtherReservation ? ('reserved' as SlotStatus) : ('available' as SlotStatus),
      updatedAt: nowIso,
    };
  });

  const nextDb: SmartParkDatabase = {
    ...db,
    bookings: updatedBookings,
    slots: updatedSlots,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function updateBookingStatusTransaction(
  db: SmartParkDatabase,
  bookingId: string,
  nextStatus: BookingStatus
): SmartParkDatabase {
  const booking = db.bookings.find((b) => b.bookingId === bookingId);
  if (!booking) throw new Error('Booking not found.');
  const nowIso = new Date().toISOString();

  const updatedBookings = db.bookings.map((b) =>
    b.bookingId === bookingId
      ? {
          ...b,
          status: nextStatus,
          cancelledAt: nextStatus === 'cancelled' ? nowIso : b.cancelledAt,
        }
      : b
  );

  const updatedSlots = db.slots.map((s) => {
    if (s.slotId !== booking.slotId) return s;
    if (s.status === 'out_of_service') return s;
    if (nextStatus === 'active') return { ...s, status: 'occupied' as SlotStatus, updatedAt: nowIso };
    if (nextStatus === 'upcoming') return { ...s, status: 'reserved' as SlotStatus, updatedAt: nowIso };
    const stillReserved = updatedBookings.some(
      (b) =>
        b.slotId === s.slotId &&
        b.bookingId !== bookingId &&
        (b.status === 'upcoming' || b.status === 'active')
    );
    return {
      ...s,
      status: stillReserved ? ('reserved' as SlotStatus) : ('available' as SlotStatus),
      updatedAt: nowIso,
    };
  });

  const nextDb: SmartParkDatabase = {
    ...db,
    bookings: updatedBookings,
    slots: updatedSlots,
  };
  saveDatabase(nextDb);
  return nextDb;
}

export function registerDriverAccount(
  db: SmartParkDatabase,
  name: string,
  email: string,
  vehiclePlate: string
): { db: SmartParkDatabase; user: UserAccount } {
  const normalizedEmail = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const user: UserAccount = {
    userId: `user_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    role: 'driver',
    vehiclePlate: vehiclePlate.trim().toUpperCase(),
    active: true,
    createdAt: new Date().toISOString(),
  };
  const nextDb: SmartParkDatabase = {
    ...db,
    users: [...db.users, user],
  };
  saveDatabase(nextDb);
  return { db: nextDb, user };
}

export function formatSlotTypeLabel(type: SlotType): string {
  switch (type) {
    case 'ev_charging':
      return 'EV Charging';
    case 'accessible':
      return 'Accessible';
    case 'compact':
      return 'Compact';
    default:
      return 'Standard';
  }
}

export function formatSlotStatusLabel(status: SlotStatus): string {
  switch (status) {
    case 'available':
      return 'Available';
    case 'reserved':
      return 'Reserved';
    case 'occupied':
      return 'Occupied';
    case 'out_of_service':
      return 'Out of Service';
  }
}

export function updateUserRoleOrStatus(
  db: SmartParkDatabase,
  userId: string,
  updates: { role?: UserRole; active?: boolean }
): SmartParkDatabase {
  const nextDb: SmartParkDatabase = {
    ...db,
    users: db.users.map((u) => (u.userId === userId ? { ...u, ...updates } : u)),
  };
  saveDatabase(nextDb);
  return nextDb;
}
