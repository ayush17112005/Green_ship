import { useState } from 'react';
import type { Route } from '../../../core/domain/Route';

interface RouteTableProps {
  routes: Route[];
  onSetBaseline: (routeId:  string) => void;
  loading?:  boolean;
}

export default function RouteTable({ routes, onSetBaseline, loading = false }: RouteTableProps) {
  const [filters, setFilters] = useState({
    vesselType: '',
    fuelType: '',
    year:  '',
  });

  // Get unique values for filters
  const vesselTypes = Array.from(new Set(routes. map(r => r.vesselType)));
  const fuelTypes = Array.from(new Set(routes.map(r => r. fuelType)));
  const years = Array.from(new Set(routes.map(r => r. year)));

  // Filter routes
  const filteredRoutes = routes.filter(route => {
    if (filters.vesselType && route.vesselType !== filters.vesselType) return false;
    if (filters.fuelType && route.fuelType !== filters. fuelType) return false;
    if (filters.year && route.year. toString() !== filters.year) return false;
    return true;
  });

  if (loading) {
    return <div className="text-center py-8">Loading routes...</div>;
  }

  return (
    <div>
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-4">
        <h3 className="font-semibold mb-3">Filters</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vessel Type
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              value={filters.vesselType}
              onChange={(e) => setFilters({ ...filters, vesselType: e.target.value })}
            >
              <option value="">All</option>
              {vesselTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuel Type
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              value={filters.fuelType}
              onChange={(e) => setFilters({ ...filters, fuelType: e.target. value })}
            >
              <option value="">All</option>
              {fuelTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              value={filters.year}
              onChange={(e) => setFilters({ ... filters, year: e.target. value })}
            >
              <option value="">All</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Route ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Vessel Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Fuel Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Year</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">GHG Intensity<br/>(gCO₂e/MJ)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Fuel Consumption<br/>(tonnes)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Distance<br/>(km)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total Emissions<br/>(tonnes CO₂e)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Baseline</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRoutes. map((route) => (
                <tr key={route.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{route.routeId}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.vesselType}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.fuelType}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.year}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.ghgIntensity. toFixed(4)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.fuelConsumption.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.distance.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{route.totalEmissions.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm">
                    {route.isBaseline ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        ✓ Baseline
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {! route.isBaseline && (
                      <button
                        onClick={() => onSetBaseline(route.routeId)}
                        className="text-blue-600 hover: text-blue-800 font-medium"
                      >
                        Set as Baseline
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRoutes.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No routes found matching filters
          </div>
        )}
      </div>
    </div>
  );
}