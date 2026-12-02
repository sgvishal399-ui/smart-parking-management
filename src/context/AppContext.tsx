import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  cancelBookingTransaction,
  createBookingTransaction,
  getStoredSessionUserId,
  loadDatabase,
  registerDriverAccount,
  resetDemoDatabase,
  saveDatabase,
  setStoredSessionUserId,
  updateBookingStatusTransaction,
  updateUserRoleOrStatus,
  type CreateBookingInput,
  type SmartParkDatabase,
} from '@/src/services/parkingService';
import type {
  Booking,
  BookingStatus,
  ParkingLot,
  ParkingSlot,
  SlotStatus,
  SlotType,
  SystemConfig,
  UserAccount,
  UserRole,
} from '@/src/types/parking';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  db: SmartParkDatabase;
  currentUser: UserAccount | null;
  authReady: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (type: ToastMessage['type'], message: string) => void;

  // Auth actions
  signInWithEmail: (email: string, password: string) => Promise<UserAccount>;
  signInDemoRole: (role: UserRole) => Promise<UserAccount>;
  signUpDriver: (name: string, email: string, vehiclePlate: string, password: string) => Promise<UserAccount>;
  signOut: () => void;

  // Driver booking actions
  createBooking: (input: Omit<CreateBookingInput, 'user'>) => Promise<Booking>;
  cancelBooking: (bookingId: string, byAdmin?: boolean) => Promise<void>;

  // Admin actions
  upsertParkingLot: (lot: Omit<ParkingLot, 'lotId'> & { lotId?: string }) => ParkingLot;
  deleteParkingLot: (lotId: string) => void;
  upsertSlot: (slot: {
    slotId?: string;
    lotId: string;
    slotLabel: string;
    floor: string;
    slotType: SlotType;
    status: SlotStatus;
    sensorId?: string;
  }) => ParkingSlot;
  deleteSlot: (slotId: string) => void;
  setSlotStatus: (slotId: string, status: SlotStatus) => void;
  setBookingStatus: (bookingId: string, status: BookingStatus) => void;
  updateUser: (userId: string, updates: { role?: UserRole; active?: boolean }) => void;
  updateConfig: (updates: Partial<SystemConfig>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<SmartParkDatabase>(() => loadDatabase());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => getStoredSessionUserId());
  const [authReady] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'smartpark_demo_db_v1') {
        setDb(loadDatabase());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    const found = db.users.find((u) => u.userId === currentUserId);
    if (!found || !found.active) return null;
    return found;
  }, [db.users, currentUserId]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<UserAccount> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password || password.length < 6) {
        throw new Error('Enter a valid email address and a password of at least 6 characters.');
      }
      const user = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        throw new Error('No account found for this email. Use Demo Sign-In or create a new driver account.');
      }
      if (!user.active) {
        throw new Error('This account has been deactivated by an administrator.');
      }
      setCurrentUserId(user.userId);
      setStoredSessionUserId(user.userId);
      showToast('success', `Signed in as ${user.name}`);
      return user;
    },
    [db.users, showToast]
  );

  const signInDemoRole = useCallback(
    async (role: UserRole): Promise<UserAccount> => {
      const user = db.users.find((u) => u.role === role && u.active);
      if (!user) {
        throw new Error(`No active demo ${role} account available.`);
      }
      setCurrentUserId(user.userId);
      setStoredSessionUserId(user.userId);
      showToast('success', `Signed in to simulated ${role === 'admin' ? 'Administrator' : 'Driver'} account`);
      return user;
    },
    [db.users, showToast]
  );

  const signUpDriver = useCallback(
    async (name: string, email: string, vehiclePlate: string, password: string): Promise<UserAccount> => {
      if (name.trim().length < 2) {
        throw new Error('Please enter your full name.');
      }
      if (!email.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }
      const result = registerDriverAccount(db, name, email, vehiclePlate);
      setDb(result.db);
      setCurrentUserId(result.user.userId);
      setStoredSessionUserId(result.user.userId);
      showToast('success', `Welcome to SmartPark, ${result.user.name}`);
      return result.user;
    },
    [db, showToast]
  );

  const signOut = useCallback(() => {
    setCurrentUserId(null);
    setStoredSessionUserId(null);
    showToast('info', 'Signed out of SmartPark.');
  }, [showToast]);

  const createBooking = useCallback(
    async (input: Omit<CreateBookingInput, 'user'>): Promise<Booking> => {
      if (!currentUser) {
        throw new Error('Please sign in before confirming a reservation.');
      }
      const result = createBookingTransaction(db, { ...input, user: currentUser });
      setDb(result.db);
      showToast('success', `Reservation ${result.booking.referenceCode} confirmed.`);
      return result.booking;
    },
    [currentUser, db, showToast]
  );

  const cancelBooking = useCallback(
    async (bookingId: string, byAdmin = false): Promise<void> => {
      const nextDb = cancelBookingTransaction(db, bookingId, byAdmin);
      setDb(nextDb);
      showToast('info', 'Booking cancelled and slot availability updated.');
    },
    [db, showToast]
  );

  const upsertParkingLot = useCallback(
    (lotInput: Omit<ParkingLot, 'lotId'> & { lotId?: string }): ParkingLot => {
      const isEdit = Boolean(lotInput.lotId);
      const lot: ParkingLot = {
        ...lotInput,
        lotId: lotInput.lotId || `lot_${Date.now()}`,
      };
      const nextDb: SmartParkDatabase = {
        ...db,
        lots: isEdit
          ? db.lots.map((l) => (l.lotId === lot.lotId ? lot : l))
          : [...db.lots, lot],
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('success', isEdit ? `Updated ${lot.name}` : `Created ${lot.name}`);
      return lot;
    },
    [db, showToast]
  );

  const deleteParkingLot = useCallback(
    (lotId: string) => {
      const nextDb: SmartParkDatabase = {
        ...db,
        lots: db.lots.filter((l) => l.lotId !== lotId),
        slots: db.slots.filter((s) => s.lotId !== lotId),
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('info', 'Parking location and its slots removed.');
    },
    [db, showToast]
  );

  const upsertSlot = useCallback(
    (slotInput: {
      slotId?: string;
      lotId: string;
      slotLabel: string;
      floor: string;
      slotType: SlotType;
      status: SlotStatus;
      sensorId?: string;
    }): ParkingSlot => {
      const isEdit = Boolean(slotInput.slotId);
      const slot: ParkingSlot = {
        slotId: slotInput.slotId || `${slotInput.lotId}_slot_${Date.now()}`,
        lotId: slotInput.lotId,
        slotLabel: slotInput.slotLabel.trim().toUpperCase(),
        floor: slotInput.floor.trim() || 'Level 1',
        slotType: slotInput.slotType,
        status: slotInput.status,
        sensorId: slotInput.sensorId?.trim() || undefined,
        telemetrySource: 'simulated',
        updatedAt: new Date().toISOString(),
      };
      const nextDb: SmartParkDatabase = {
        ...db,
        slots: isEdit
          ? db.slots.map((s) => (s.slotId === slot.slotId ? slot : s))
          : [...db.slots, slot],
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('success', isEdit ? `Slot ${slot.slotLabel} updated` : `Slot ${slot.slotLabel} added`);
      return slot;
    },
    [db, showToast]
  );

  const deleteSlot = useCallback(
    (slotId: string) => {
      const nextDb: SmartParkDatabase = {
        ...db,
        slots: db.slots.filter((s) => s.slotId !== slotId),
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('info', 'Parking slot removed.');
    },
    [db, showToast]
  );

  const setSlotStatus = useCallback(
    (slotId: string, status: SlotStatus) => {
      const nowIso = new Date().toISOString();
      const nextDb: SmartParkDatabase = {
        ...db,
        slots: db.slots.map((s) => (s.slotId === slotId ? { ...s, status, updatedAt: nowIso } : s)),
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('success', 'Slot availability updated.');
    },
    [db, showToast]
  );

  const setBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus) => {
      const nextDb = updateBookingStatusTransaction(db, bookingId, status);
      setDb(nextDb);
      showToast('success', `Booking status set to ${status}.`);
    },
    [db, showToast]
  );

  const updateUser = useCallback(
    (userId: string, updates: { role?: UserRole; active?: boolean }) => {
      const nextDb = updateUserRoleOrStatus(db, userId, updates);
      setDb(nextDb);
      showToast('success', 'User account updated.');
    },
    [db, showToast]
  );

  const updateConfig = useCallback(
    (updates: Partial<SystemConfig>) => {
      const nextDb: SmartParkDatabase = {
        ...db,
        config: { ...db.config, ...updates },
      };
      saveDatabase(nextDb);
      setDb(nextDb);
      showToast('success', 'System rules updated.');
    },
    [db, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDemoDatabase();
    setDb(fresh);
    showToast('info', 'Simulated parking data restored to default seed.');
  }, [showToast]);

  const value: AppContextValue = {
    db,
    currentUser,
    authReady,
    toasts,
    dismissToast,
    showToast,
    signInWithEmail,
    signInDemoRole,
    signUpDriver,
    signOut,
    createBooking,
    cancelBooking,
    upsertParkingLot,
    deleteParkingLot,
    upsertSlot,
    deleteSlot,
    setSlotStatus,
    setBookingStatus,
    updateUser,
    updateConfig,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
