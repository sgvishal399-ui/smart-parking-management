# SmartPark — Smart Parking Management System

SmartPark is a responsive web platform for discovering parking facilities, inspecting bay availability, reserving slots with overlap protection, generating scannable QR check-in passes, and managing operations through a role-protected administrator console.

## Current Mode: Simulated Demo Mode

Because Firebase was not provisioned for this workspace, SmartPark currently runs in **Simulated Demo Mode** backed by `localStorage` (`smartpark_demo_db_v1`).

- **Simulated Parking Data**: All parking lots, bays, bookings, and user accounts are seeded locally so every feature can be tested without physical hardware or cloud credentials.
- **IoT / ESP32 Sensor Readiness**: Slots include `sensorId` and `telemetrySource` fields ready for future ESP32/IR bay telemetry, and the UI explicitly marks physical sensor streams as disconnected until real hardware endpoints are wired.
- **Demo Accounts**: On `/login`, use **Demo Driver** (`driver@smartpark.demo`) or **Demo Admin** (`admin@smartpark.demo`), or register a new driver account at `/signup`.

## Features

- **Driver Experience**:
  - Search and filter parking locations by district, max hourly rate, and open-bay availability (`/find-parking`)
  - Interactive floor-by-floor slot grid showing `Available`, `Reserved`, `Occupied`, and `Out of Service` bays (`/parking/:lotId`)
  - Double-booking prevention checking overlapping time windows prior to confirmation (`/book/:lotId`)
  - Transparent hourly rate calculation and clearly labelled simulated payment / Pay at Location options
  - Print-friendly QR check-in pass encoding a non-sensitive booking reference (`/booking-confirmation/:bookingId`)
  - Driver Dashboard (`/dashboard`) and My Bookings (`/my-bookings`) with policy-aware cancellations

- **Administrator Console** (`/admin`, protected by `AdminRoute`):
  - Overview metrics, Recharts analytics (`Bookings by Day`, `Slot Utilization by Location`), and operational alerts (`/admin`)
  - Full CRUD for parking locations, hourly rates, opening hours, slots, ESP32 sensor IDs, and manual bay overrides (`/admin/parking`)
  - Gate QR reference verification tool, booking lifecycle actions (`Check In`, `Complete`, `Cancel`), user role/status controls, and demo reset (`/admin/bookings-users`)

## Local Development

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

## Environment Variables (`.env.example`)

- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`: Optional Firebase Web SDK credentials for replacing the `src/services/parkingService.ts` adapter with live Firestore & Auth.
- `VITE_GOOGLE_MAPS_API_KEY`: Optional Google Maps Platform browser key. When unset, SmartPark renders an interactive coordinate directory without inventing placeholder keys.

## Future ESP32 / IoT Sensor Integration

Each slot record stores an optional `sensorId` (e.g., `ESP32-CG-01`). When deploying hardware ultrasonic or IR bay sensors, push authenticated `sensorEvents` (`sensorId`, `slotId`, `detectedStatus`, `timestamp`) to a backend webhook or Firestore trigger to transition `telemetrySource` from `simulated` to live sensor telemetry.
