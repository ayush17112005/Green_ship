import { useState } from 'react';
import { apiClient } from '../../infrastructure/ApiClient';
import { formatNumber, gCO2eToTonnes } from '../../../shared/helpers';
import type { BankingRecord } from '../../../core/domain/BankingRecord';
import { AxiosError } from 'axios';

export default function BankingPage() {
  const [shipId, setShipId] = useState('SHIP001');
  const [year, setYear] = useState(2025);
  
  const [cbData, setCbData] = useState<{
    cb_before: number;
    applied: number;
    cb_after: number;
  } | null>(null);
  
  const [history, setHistory] = useState<BankingRecord[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCB = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const cb = await apiClient.getComplianceBalance(shipId, year);
      
      setCbData({
        cb_before: cb.complianceBalance,
        applied: 0,
        cb_after:  cb.complianceBalance,
      });
      
      // Load banking history
      const historyData = await apiClient.getBankingHistory(shipId);
      setHistory(historyData);
      
      // Calculate current balance
      const currentBalance = historyData.reduce((sum, record) => {
        if (record.transactionType === 'BANK') {
          return sum + record.amount;
        } else {
          return sum - record.amount;
        }
      }, 0);
      setBalance(currentBalance);
      
    } catch (err) {
      let errorMessage = 'Failed to load CB';
      
      if (err instanceof AxiosError) {
        errorMessage = err.response?.data?.error || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    if (! cbData || cbData.cb_before <= 0) {
      alert('Cannot bank negative or zero CB! ');
      return;
    }
    
    try {
      await apiClient.bankSurplus(shipId, year, cbData.cb_before);
      alert('Surplus banked successfully!');
      loadCB();
    } catch (err) {
      let errorMessage = 'Failed to bank';
      
      if (err instanceof AxiosError) {
        errorMessage = err.response?.data?.error || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      alert('Failed to bank: ' + errorMessage);
    }
  };

  const handleApply = async () => {
    if (balance <= 0) {
      alert('No banked credits available!');
      return;
    }
    
    if (! cbData || cbData.cb_before >= 0) {
      alert('No deficit to apply credits to!');
      return;
    }
    
    const amountToApply = Math.min(balance, Math.abs(cbData.cb_before));
    
    try {
      await apiClient.applyBankedCredits(shipId, year, amountToApply);
      alert('Banked credits applied successfully!');
      loadCB();
    } catch (err) {
      let errorMessage = 'Failed to apply credits';
      
      if (err instanceof AxiosError) {
        errorMessage = err.response?. data?.error || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      alert('Failed to apply credits: ' + errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🏦 Banking (Article 20)
          </h1>
          <p className="text-gray-600">
            Bank surplus CB or apply banked credits to deficits
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ship ID</label>
              <input
                type="text"
                value={shipId}
                onChange={(e) => setShipId(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="SHIP001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value={2024}>2024</option>
                <option value={2025}>2025</option>
                <option value={2026}>2026</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={loadCB}
                disabled={loading}
                className="w-full bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                {loading ? 'Loading...' :  'Load CB'}
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* KPIs */}
        {cbData && (
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="text-gray-600 text-sm font-medium mb-2">CB Before</div>
              <div className={`text-3xl font-bold ${cbData.cb_before >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatNumber(gCO2eToTonnes(cbData.cb_before))} t
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formatNumber(cbData.cb_before)} gCO₂e
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
              <div className="text-gray-600 text-sm font-medium mb-2">Banked Balance</div>
              <div className="text-3xl font-bold text-purple-600">
                {formatNumber(gCO2eToTonnes(balance))} t
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formatNumber(balance)} gCO₂e
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
              <div className="text-gray-600 text-sm font-medium mb-2">CB After</div>
              <div className={`text-3xl font-bold ${cbData.cb_after >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatNumber(gCO2eToTonnes(cbData.cb_after))} t
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formatNumber(cbData.cb_after)} gCO₂e
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        {cbData && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Actions</h3>
            <div className="flex gap-4">
              <button
                onClick={handleBank}
                disabled={cbData.cb_before <= 0}
                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                🏦 Bank Surplus
              </button>
              <button
                onClick={handleApply}
                disabled={balance <= 0 || cbData.cb_before >= 0}
                className="flex-1 bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                💳 Apply Banked Credits
              </button>
            </div>
            <div className="mt-4 text-sm text-gray-600">
              <p>• <strong>Bank Surplus:</strong> Save positive CB for future use (disabled if CB ≤ 0)</p>
              <p>• <strong>Apply Credits:</strong> Use banked credits to offset deficit (disabled if no balance or no deficit)</p>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h3 className="font-semibold text-gray-800">Transaction History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Amount</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Balance After</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Year</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {history.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {new Date(record.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-flex items-center px-2. 5 py-0.5 rounded-full text-xs font-medium ${
                          record.transactionType === 'BANK' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {record.transactionType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        {formatNumber(gCO2eToTonnes(record.amount))} t
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {formatNumber(gCO2eToTonnes(record.remainingBalance))} t
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{record.year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}