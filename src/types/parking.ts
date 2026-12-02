export type UserRole = 'driver' | 'admin';

export interface UserAccount {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  vehiclePlate?: string;
  active: boolean;
  createdAt: string;
}

export type SlotStatus = 'available' | 'reserved' | 'occupied' | 'out_of_service';
export type SlotType = 'standard' | 'ev_charging' | 'accessible' | 'compact';

export interface ParkingLot {
  lotId: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  openingHours: string;
  hourlyRate: number;
  active: boolean;
  imageUrl: string;
  rules: string[];
  amenities: string[];
  cancellationPolicyMinutes: number;
  totalFloors: number;
}

export interface ParkingSlot {
  slotId: string;
  lotId: string;
  slotLabel: string;
  floor: string;
  slotType: SlotType;
  status: SlotStatus;
  sensorId?: string;
  telemetrySource: 'simulated' | 'esp32_unavailable';
  updatedAt: string;
}

export type BookingStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type PaymentMethod = 'pay_at_location' | 'simulated_card';

export interface Booking {
  bookingId: string;
  referenceCode: string;
  userId: string;
  userName: string;
  userEmail: string;
  lotId: string;
  lotName: string;
  slotId: string;
  slotLabel: string;
  vehiclePlate: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  hourlyRate: number;
  estimatedAmount: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
}

export interface SensorEvent {
  eventId: string;
  sensorId: string;
  slotId: string;
  detectedStatus: SlotStatus;
  timestamp: string;
  verified: boolean;
}

export interface SystemConfig {
  mode: 'demo_simulated' | 'firebase_live';
  iotHardwareConnected: boolean;
  defaultCancellationPolicyMinutes: number;
  currencyCode: string;
}

export interface LotAvailabilitySummary {
  total: number;
  available: number;
  reserved: number;
  occupied: number;
  outOfService: number;
}
