import { ArrowRight, Calendar, Clock, MapPin, QrCode, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FacilityImage } from '@/src/components/FacilityImage';
import { useApp } from '@/src/context/AppContext';
import { HERO_IMAGE_URL } from '@/src/data/seedData';
import { summarizeLotSlots } from '@/src/services/parkingService';

export function Home() {
  const { db } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [date, setDate] = useState('2026-12-02');
  const [duration, setDuration] = useState('2');

  const activeLots = db.lots.filter((l) => l.active);
  const globalStats = summarizeLotSlots(
    db.slots.filter((s) => activeLots.some((l) => l.lotId === s.lotId))
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (date) params.set('date', date);
    if (duration) params.set('hours', duration);
    navigate(`/find-parking?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="text-xs font-medium text-slate-500">
                  Simulated Demo Mode · Hardware Sensor Stream Disconnected
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                >
                  Reserve verified city parking slots before you arrive.
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Browse real-time simulated bay availability across four downtown and transit
                  facilities, lock in transparent hourly rates, and check in with a scannable QR
                  booking pass.
                </p>
              </div>

              {/* Search Form */}
              <form
                onSubmit={handleSearch}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label htmlFor="home-location" className="block text-xs font-medium text-slate-700 mb-1">
                      Location or district
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="home-location"
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Downtown, Harbor, Rail..."
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <label htmlFor="home-date" className="block text-xs font-medium text-slate-700 mb-1">
                      Arrival date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="home-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="home-duration" className="block text-xs font-medium text-slate-700 mb-1">
                      Duration
                    </label>
                    <select
                      id="home-duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="1">1 hour</option>
                      <option value="2">2 hours</option>
                      <option value="4">4 hours</option>
                      <option value="8">8 hours</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Double-booking protection enabled across all bays.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Find Available Slots
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[400px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <FacilityImage
                  src={HERO_IMAGE_URL}
                  alt="Modern urban smart parking pavilion at dusk with lit bay indicators"
                  title="SmartPark Urban Pavilion"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column summary strip directly below hero split */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-slate-500">Active Locations</p>
              <p className="text-2xl font-display font-bold text-slate-900 tabular-nums mt-1">
                {activeLots.length} Facilities
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Available Slots (Simulated)</p>
              <p className="text-2xl font-display font-bold text-emerald-700 tabular-nums mt-1">
                {globalStats.available} Open
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Reserved Windows</p>
              <p className="text-2xl font-display font-bold text-slate-900 tabular-nums mt-1">
                {globalStats.reserved} Bays
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total Monitored Capacity</p>
              <p className="text-2xl font-display font-bold text-slate-900 tabular-nums mt-1">
                {globalStats.total} Spaces
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Parking Locations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Featured Parking Locations
            </h2>
            <p className="text-sm text-slate-600">
              Select a facility to inspect floor-by-floor bay layouts, EV charging availability, and rules.
            </p>
          </div>
          <Link
            to="/find-parking"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:text-slate-700 whitespace-nowrap shrink-0"
          >
            View all locations
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeLots.map((lot) => {
            const stats = summarizeLotSlots(db.slots, lot.lotId);
            return (
              <Link
                key={lot.lotId}
                to={`/parking/${lot.lotId}`}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-900 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <FacilityImage
                    src={lot.imageUrl}
                    alt={`${lot.name} parking facility`}
                    title={lot.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold text-slate-900 group-hover:underline">
                      {lot.name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{lot.address}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-medium text-emerald-700 tabular-nums">
                      {stats.available} / {stats.total} open
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      ${lot.hourlyRate.toFixed(2)}/hr
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How SmartPark Works + IoT Disclosure */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              How SmartPark Works
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              From finding an open bay to presenting your gate check-in pass, every step enforces
              consistent availability and transparent pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">01</span>
                <Clock className="w-4 h-4 text-slate-700" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Inspect Slot Availability
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Filter lots by district, rate, and bay type (Standard, EV Charging, Accessible, or
                Compact) with clear status labels.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">02</span>
                <ShieldCheck className="w-4 h-4 text-slate-700" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Prevent Double-Booking
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Select your arrival and exit window. Our booking check verifies overlapping windows
                and locks the slot immediately upon confirmation.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">03</span>
                <QrCode className="w-4 h-4 text-slate-700" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Present Your QR Reference
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Receive a print-friendly pass with a unique reference code and scannable QR payload
                for attendant or gate check-in validation.
              </p>
            </div>
          </div>

          {/* Simulated Demo & Hardware Readiness Notice */}
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                Simulated Availability & ESP32 Hardware Readiness
              </p>
              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                Slot statuses in this preview are simulated locally in your browser so you can test
                bookings, cancellations, and admin overrides without physical sensors. Live ESP32/IR
                bay telemetry is labelled unavailable until hardware endpoints are connected.
              </p>
            </div>
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Try Driver or Admin Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
