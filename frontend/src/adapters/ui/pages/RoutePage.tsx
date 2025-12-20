import { useState, useEffect } from 'react';
import { apiClient } from '../../infrastructure/ApiClient';
import RouteTable from '../components/RouteTable';
import type { Route } from '../../../core/domain/Route';

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAllRoutes();
      setRoutes(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load routes';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      await apiClient.setBaseline(routeId);
      // Reload routes to show updated baseline
      await loadRoutes();
      alert(`Route ${routeId} set as baseline! `);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to set baseline';
      alert('Failed to set baseline: ' + errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🗺️ Routes
          </h1>
          <p className="text-gray-600">
            View and manage ship routes.  Set a baseline for comparison.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <RouteTable 
          routes={routes} 
          onSetBaseline={handleSetBaseline}
          loading={loading}
        />
      </div>
    </div>
  );
}