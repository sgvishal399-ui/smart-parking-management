import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '@/src/context/AppContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, authReady } = useApp();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-slate-600">
        Verifying session...
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, authReady } = useApp();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-slate-600">
        Verifying administrator permissions...
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (currentUser.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Administrator access required</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your current account ({currentUser.email}) has Driver permissions. Sign in with an
            authorized Administrator account to manage parking lots, slots, pricing, or users.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
