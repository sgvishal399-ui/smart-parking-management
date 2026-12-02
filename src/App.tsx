/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { Footer } from '@/src/components/Footer';
import { Navbar } from '@/src/components/Navbar';
import { AdminRoute, ProtectedRoute } from '@/src/components/RouteGuards';
import { ToastContainer } from '@/src/components/ToastContainer';
import { AppProvider } from '@/src/context/AppContext';
import { BookingConfirmation } from '@/src/pages/BookingConfirmation';
import { BookingPage } from '@/src/pages/BookingPage';
import { FindParking } from '@/src/pages/FindParking';
import { Home } from '@/src/pages/Home';
import { Login } from '@/src/pages/Login';
import { MyBookings } from '@/src/pages/MyBookings';
import { NotFound } from '@/src/pages/NotFound';
import { ParkingDetails } from '@/src/pages/ParkingDetails';
import { Signup } from '@/src/pages/Signup';
import { UserDashboard } from '@/src/pages/UserDashboard';
import { AdminDashboard } from '@/src/pages/admin/AdminDashboard';
import { AdminLayout } from '@/src/pages/admin/AdminLayout';
import { ManageBookingsUsers } from '@/src/pages/admin/ManageBookingsUsers';
import { ManageParking } from '@/src/pages/admin/ManageParking';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/find-parking" element={<FindParking />} />
                <Route path="/parking/:lotId" element={<ParkingDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route
                  path="/book/:lotId"
                  element={
                    <ProtectedRoute>
                      <BookingPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/booking-confirmation/:bookingId"
                  element={
                    <ProtectedRoute>
                      <BookingConfirmation />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-bookings"
                  element={
                    <ProtectedRoute>
                      <MyBookings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="parking" element={<ManageParking />} />
                  <Route path="bookings-users" element={<ManageBookingsUsers />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
