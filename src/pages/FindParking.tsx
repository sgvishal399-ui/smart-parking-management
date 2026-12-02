import { Clock, Map, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FacilityImage } from '@/src/components/FacilityImage';
import { MapSection } from '@/src/components/MapSection';
import { useApp } from '@/src/context/AppContext';
import { summarizeLotSlots } from '@/src/services/parkingService';

export function FindParking() {
  const { db } = useApp();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [maxRate, setMaxRate] = useState<string>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'availability' | 'price_asc' | 'name'>('availability');
  const [showMap, setShowMap] = useState(false);

  const activeLots = useMemo(() => db.lots.filter((l) => l.active), [db.lots]);

  const filteredLots = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeLots
      .map((lot) => ({
        lot,
        stats: summarizeLotSlots(db.slots, lot.lotId),
      }))
      .filter(({ lot, stats }) => {
        if (q) {
          const hay = `${lot.name} ${lot.address} ${lot.district}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (maxRate !== 'all' && lot.hourlyRate > Number(maxRate)) {
          return false;
        }
        if (onlyAvailable && stats.available === 0) {
          return false;
        }
        return true;
      });

    list.sort((a, b) => {
      if (sortBy === 'price_asc') return a.lot.hourlyRate - b.lot.hourlyRate;
      if (sortBy === 'name') return a.lot.name.localeCompare(b.lot.name);
      return b.stats.available - a.stats.available;
    });

    return list;
  }, [activeLots, db.slots, maxRate, onlyAvailable, query, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setMaxRate('all');
    setOnlyAvailable(false);
    setSortBy('availability');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Find Parking Locations
          </h1>
          <p className="text-sm text-slate-600">
            Compare hourly rates, opening hours, and simulated open bays across active facilities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Map className="w-4 h-4" />
          {showMap ? 'Hide Map Directory' : 'Show Map Directory'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5">
            <label htmlFor="find-search" className="block text-xs font-medium text-slate-700 mb-1">
              Search facility, street, or district
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="find-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Civic, Waterfront, Transit..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="find-rate" className="block text-xs font-medium text-slate-700 mb-1">
              Max hourly rate
            </label>
            <select
              id="find-rate"
              value={maxRate}
              onChange={(e) => setMaxRate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="all">Any price</option>
              <option value="3">Up to $3.00/hr</option>
              <option value="4">Up to $4.00/hr</option>
              <option value="5">Up to $5.00/hr</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="find-sort" className="block text-xs font-medium text-slate-700 mb-1">
              Sort results
            </label>
            <select
              id="find-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="availability">Most available slots</option>
              <option value="price_asc">Lowest hourly rate</option>
              <option value="name">Facility name (A–Z)</option>
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center h-[38px]">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
              />
              <span>Open bays only</span>
            </label>
          </div>
        </div>
      </div>

      {showMap && <MapSection lots={filteredLots.map((item) => item.lot)} slots={db.slots} />}

      {/* Results */}
      {filteredLots.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <SlidersHorizontal className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">No matching parking locations</h2>
            <p className="text-sm text-slate-600">
              Try clearing your price ceiling or searching another district.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredLots.map(({ lot, stats }) => (
            <div
              key={lot.lotId}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col sm:flex-row"
            >
              <div className="sm:w-52 shrink-0 aspect-[4/3] sm:aspect-auto bg-slate-100">
                <FacilityImage
                  src={lot.imageUrl}
                  alt={`${lot.name} exterior`}
                  title={lot.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-slate-900">{lot.name}</h2>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      ${lot.hourlyRate.toFixed(2)}/hr
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{lot.address}</span>
                  </p>

                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{lot.openingHours}</span>
                  </p>

                  <p className="text-xs text-slate-500">
                    {lot.amenities.slice(0, 3).join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs tabular-nums">
                    <span
                      className={`font-semibold ${
                        stats.available > 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {stats.available} available
                    </span>
                    <span className="text-slate-400"> · </span>
                    <span className="text-slate-600">{stats.total} total bays</span>
                  </div>

                  <Link
                    to={`/parking/${lot.lotId}`}
                    className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    View Slots
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
