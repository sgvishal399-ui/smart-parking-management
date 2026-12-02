import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="font-mono text-sm font-semibold text-slate-500">404</p>
      <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
        Page not found
      </h1>
      <p className="text-sm text-slate-600 leading-relaxed">
        The requested SmartPark route does not exist or has been moved.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-4 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
        >
          Back to Home
        </Link>
        <Link
          to="/find-parking"
          className="px-4 py-2.5 text-sm font-medium bg-white border border-slate-300 text-slate-900 rounded-lg hover:bg-slate-50"
        >
          Find Parking
        </Link>
      </div>
    </div>
  );
}
