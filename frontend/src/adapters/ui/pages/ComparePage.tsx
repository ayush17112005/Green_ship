import { useState, useEffect } from 'react';
import { apiClient } from '../../infrastructure/ApiClient';
import ComparisonChart from '../components/ComparisonChart';
import { FUELEU_TARGET_2025 } from '../../../shared/constants';
import { formatNumber, calculatePercentDiff } from '../../../shared/helpers';
import type { Route } from '../../../core/domain/Route';
import { AxiosError } from 'axios';

export default function ComparePage() {
  const [year, setYear] = useState(2025);
  const [baseline, setBaseline] = useState<Route | null>(null);
  const [comparisons, setComparisons] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiClient.compareRoutes(year);
      
      console.log('Result from API:', result);
      
      if (result && result.baseline) {
        setBaseline(result.baseline);
      }
      
      if (result && result.comparisons && Array.isArray(result.comparisons)) {
        setComparisons(result.comparisons);
      } else {
        setComparisons([]);
      }
      
    } catch (err) {
      let errorMessage = 'Failed to compare routes';
      
      if (err instanceof AxiosError) {
        errorMessage = err.response?.data?.error || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setComparisons([]);
      setBaseline(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCompare();
  }, []);

  // Prepare chart data
  const chartData = baseline ? [
    {
      routeId: baseline.routeId + ' (Baseline)',
      ghgIntensity: baseline.ghgIntensity,
      isBaseline: true,
    },
    ... comparisons.map(route => ({
      routeId:  route.routeId,  // ← Changed from c.route.routeId
      ghgIntensity: route. ghgIntensity,
      isBaseline: false,
    })),
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🔄 Compare Routes
          </h1>
          <p className="text-gray-600">
            Compare routes against baseline using FuelEU target:  <strong>{FUELEU_TARGET_2025} gCO₂e/MJ</strong>
          </p>
        </div>

        {/* Year Selector */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex items-center gap-4">
            <label className="font-semibold text-gray-700">Select Year:</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-4 py-2"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
            <button
              onClick={handleCompare}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ?  'Loading...' : 'Compare'}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Baseline Info */}
        {baseline && (
          <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">
              📍 Baseline Route:  {baseline.routeId}
            </h3>
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Vessel: </span> <strong>{baseline.vesselType}</strong>
              </div>
              <div>
                <span className="text-blue-700">Fuel: </span> <strong>{baseline.fuelType}</strong>
              </div>
              <div>
                <span className="text-blue-700">GHG Intensity:</span> <strong>{baseline.ghgIntensity. toFixed(4)} gCO₂e/MJ</strong>
              </div>
              <div>
                <span className="text-blue-700">Year:</span> <strong>{baseline. year}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="mb-6">
            <ComparisonChart data={chartData} />
          </div>
        )}

        {/* Comparison Table */}
        {baseline && comparisons.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h3 className="font-semibold text-gray-800">Comparison Results</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Route ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Vessel Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Fuel Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">GHG Intensity<br/>(gCO₂e/MJ)</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">% Difference<br/>vs Baseline</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">vs Target<br/>({FUELEU_TARGET_2025})</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Compliant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {comparisons.map((route) => {
                    const percentDiff = calculatePercentDiff(baseline. ghgIntensity, route. ghgIntensity);
                    const isCompliantVsTarget = route.ghgIntensity <= FUELEU_TARGET_2025;
                    const diffVsTarget = route.ghgIntensity - FUELEU_TARGET_2025;
                    
                    return (
                      <tr key={route.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{route.routeId}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{route.vesselType}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{route.fuelType}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{route.ghgIntensity.toFixed(4)}</td>
                        <td className={`px-4 py-3 text-sm font-semibold ${percentDiff > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {percentDiff > 0 ? '+' : ''}{formatNumber(percentDiff, 2)}%
                        </td>
                        <td className={`px-4 py-3 text-sm font-semibold ${diffVsTarget > 0 ?  'text-red-600' : 'text-green-600'}`}>
                          {diffVsTarget > 0 ?  '+' : ''}{formatNumber(diffVsTarget, 4)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {isCompliantVsTarget ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✅ Compliant
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              ❌ Non-Compliant
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {! loading && comparisons.length === 0 && ! error && (
          <div className="bg-gray-50 border border-gray-200 p-8 rounded-lg text-center text-gray-600">
            Select a year and click "Compare" to see results
          </div>
        )}
      </div>
    </div>
  );
}