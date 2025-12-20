import { useEffect, useState } from 'react';
import { apiClient } from '../../infrastructure/ApiClient';
import { Link } from 'react-router-dom';

interface DashboardStats {
  totalRoutes: number;
  compliantShips: number;
  totalPools: number;
  bankedCredits: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRoutes: 0,
    compliantShips: 0,
    totalPools:  0,
    bankedCredits: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);

      // Get routes count
      const routesRes = await apiClient.getAllRoutes();
      const routesCount = routesRes?. length || 0;

      // Get pools count
      const poolsRes = await apiClient.getAllPools();
      const poolsCount = poolsRes?.length || 0;

      setStats({
        totalRoutes:  routesCount,
        compliantShips: 3, // You can calculate this from compliance API
        totalPools: poolsCount,
        bankedCredits: 150, // You can get this from banking API
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🚢</div>
          <div className="text-xl text-gray-600">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📊 Dashboard
          </h1>
          <p className="text-gray-600">
            FuelEU Maritime Compliance Management System
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Routes</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalRoutes}</p>
                <p className="text-xs text-gray-500 mt-1">Available routes</p>
              </div>
              <div className="text-4xl">🗺️</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Compliant Ships</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.compliantShips}</p>
                <p className="text-xs text-gray-500 mt-1">Meeting targets</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Pools</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalPools}</p>
                <p className="text-xs text-gray-500 mt-1">Compliance pools</p>
              </div>
              <div className="text-4xl">🤝</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Banked Credits</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.bankedCredits}t</p>
                <p className="text-xs text-gray-500 mt-1">Available surplus</p>
              </div>
              <div className="text-4xl">🏦</div>
            </div>
          </div>
        </div>

        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <span className="mr-2">👋</span>
            Welcome to FuelEU Maritime Compliance Dashboard!
          </h2>
          <p className="text-gray-700 mb-6">
            This dashboard helps you manage FuelEU Maritime compliance for your fleet. 
            Navigate using the menu above to access different features.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <Link to="/routes" className="block group">
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 hover:border-blue-400 transition-all">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center group-hover:text-blue-700">
                  <span className="text-2xl mr-2">🗺️</span>
                  Routes Management
                </h3>
                <p className="text-blue-800 text-sm">
                  View all ship routes, set baseline routes, and compare different route options
                  for optimal compliance.
                </p>
                <div className="mt-3 text-blue-600 text-sm font-medium group-hover:underline">
                  Go to Routes →
                </div>
              </div>
            </Link>

            <Link to="/compare" className="block group">
              <div className="bg-cyan-50 p-6 rounded-lg border border-cyan-200 hover:border-cyan-400 transition-all">
                <h3 className="font-semibold text-cyan-900 mb-3 flex items-center group-hover:text-cyan-700">
                  <span className="text-2xl mr-2">🔄</span>
                  Route Comparison
                </h3>
                <p className="text-cyan-800 text-sm">
                  Compare routes against baseline using FuelEU target (89.34 gCO₂e/MJ).
                  View charts and detailed analysis. 
                </p>
                <div className="mt-3 text-cyan-600 text-sm font-medium group-hover:underline">
                  Compare Routes →
                </div>
              </div>
            </Link>

            <Link to="/banking" className="block group">
              <div className="bg-purple-50 p-6 rounded-lg border border-purple-200 hover:border-purple-400 transition-all">
                <h3 className="font-semibold text-purple-900 mb-3 flex items-center group-hover:text-purple-700">
                  <span className="text-2xl mr-2">🏦</span>
                  Banking System (Article 20)
                </h3>
                <p className="text-purple-800 text-sm">
                  Manage surplus and deficit credits.  Bank surplus for later or borrow
                  from your banked credits when needed.
                </p>
                <div className="mt-3 text-purple-600 text-sm font-medium group-hover:underline">
                  Manage Banking →
                </div>
              </div>
            </Link>

            <Link to="/pooling" className="block group">
              <div className="bg-green-50 p-6 rounded-lg border border-green-200 hover:border-green-400 transition-all">
                <h3 className="font-semibold text-green-900 mb-3 flex items-center group-hover:text-green-700">
                  <span className="text-2xl mr-2">🤝</span>
                  Pooling Compliance (Article 21)
                </h3>
                <p className="text-green-800 text-sm">
                  Create or join compliance pools with other ships to share surplus
                  and achieve group compliance. 
                </p>
                <div className="mt-3 text-green-600 text-sm font-medium group-hover:underline">
                  Create Pool →
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Quick Info */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-2 flex items-center">
              <span className="mr-2">ℹ️</span>
              FuelEU Target 2025
            </h3>
            <p className="text-3xl font-bold">89.34</p>
            <p className="text-sm opacity-90">gCO₂e/MJ</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-2 flex items-center">
              <span className="mr-2">📋</span>
              Compliance Status
            </h3>
            <p className="text-3xl font-bold">{stats.compliantShips}/{stats.totalRoutes}</p>
            <p className="text-sm opacity-90">Ships compliant</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-2 flex items-center">
              <span className="mr-2">⚖️</span>
              Regulation
            </h3>
            <p className="text-xl font-bold">FuelEU Maritime</p>
            <p className="text-sm opacity-90">EU Regulation 2023/1805</p>
          </div>
        </div>
      </div>
    </div>
  );
}