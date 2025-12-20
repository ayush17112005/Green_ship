import { useState } from 'react';
import { apiClient } from '../../infrastructure/ApiClient';
import { validatePool, formatNumber, gCO2eToTonnes } from '../../../shared/helpers';
import type { Pool } from '../../../core/domain/Pool';
import { AxiosError } from 'axios';

interface ShipInput {
  shipId: string;
  adjustedCB?: number;
}

export default function PoolingPage() {
  const [poolName, setPoolName] = useState('');
  const [year, setYear] = useState(2025);
  const [ships, setShips] = useState<ShipInput[]>([{ shipId: '' }]);
  const [createdPool, setCreatedPool] = useState<Pool | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const addShip = () => {
    setShips([...ships, { shipId: '' }]);
  };

  const removeShip = (index: number) => {
    setShips(ships.filter((_, i) => i !== index));
  };

  const updateShipId = (index: number, shipId: string) => {
    const updated = [... ships];
    updated[index]. shipId = shipId;
    setShips(updated);
  };

  const loadAdjustedCB = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load adjusted CB for each ship
      const updatedShips = await Promise.all(
        ships. map(async (ship) => {
          if (! ship.shipId. trim()) return ship;
          
          try {
            const cb = await apiClient.getAdjustedCB(ship.shipId, year);
            return {
              ...ship,
              adjustedCB: cb. adjustedCB,
            };
          } catch {
            // Silently fail for individual ships
            return ship;
          }
        })
      );
      
      setShips(updatedShips);
      
      // Validate
      const validShips = updatedShips.filter(s => s.adjustedCB !== undefined);
      if (validShips.length > 0) {
        const validation = validatePool(validShips. map(s => ({
          shipId: s.shipId,
          adjustedCB: s.adjustedCB! ,
        })));
        setValidationErrors(validation.errors);
      }
      
    } catch (err) {
      let errorMessage = 'Failed to load adjusted CB';
      
      if (err instanceof AxiosError) {
        errorMessage = err. response?.data?.error || err.message;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePool = async () => {
    if (!poolName.trim()) {
      alert('Please enter a pool name');
      return;
    }
    
    const validShips = ships.filter(s => s.shipId.trim() && s.adjustedCB !== undefined);
    
    if (validShips.length < 2) {
      alert('Pool must have at least 2 ships with loaded CB');
      return;
    }
    
    const validation = validatePool(validShips. map(s => ({
      shipId: s.shipId,
      adjustedCB: s. adjustedCB!,
    })));
    
    if (!validation.isValid) {
      alert('Pool validation failed:\n' + validation.errors.join('\n'));
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const pool = await apiClient.createPool({
        poolName,
        year,
        ships: validShips.map(s => ({ shipId: s.shipId })),
        createdBy: 'Admin',
        description: 'Created from UI',
      });
      
      setCreatedPool(pool);
      alert('Pool created successfully!');
      
    } catch (err) {
      let errorMessage = 'Failed to create pool';
      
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

  const totalCB = ships.reduce((sum, s) => sum + (s.adjustedCB || 0), 0);
  const isPoolValid = validationErrors.length === 0 && ships.filter(s => s.adjustedCB !== undefined).length >= 2;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🤝 Pooling (Article 21)
          </h1>
          <p className="text-gray-600">
            Create compliance pools by combining adjusted CB from multiple ships
          </p>
        </div>

        {/* Create Pool Form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="font-semibold text-gray-800 mb-4">Create New Pool</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pool Name</label>
              <input
                type="text"
                value={poolName}
                onChange={(e) => setPoolName(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                placeholder="Green Alliance 2025"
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
          </div>

          {/* Ships */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Member Ships</label>
            {ships.map((ship, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={ship.shipId}
                  onChange={(e) => updateShipId(index, e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                  placeholder={`SHIP${String(index + 1).padStart(3, '0')}`}
                />
                {ship.adjustedCB !== undefined && (
                  <div className={`px-4 py-2 rounded-md font-semibold ${ship.adjustedCB >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {formatNumber(gCO2eToTonnes(ship.adjustedCB))} t
                  </div>
                )}
                {ships.length > 1 && (
                  <button
                    onClick={() => removeShip(index)}
                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                  >
                    ❌
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addShip}
              className="mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              + Add Ship
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={loadAdjustedCB}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ?  'Loading...' : 'Load Adjusted CB'}
            </button>
            <button
              onClick={handleCreatePool}
              disabled={!isPoolValid || loading}
              className="flex-1 bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              Create Pool
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
            <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Validation Issues:</h4>
            <ul className="list-disc list-inside text-yellow-800 text-sm">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Pool Sum Indicator */}
        {ships.some(s => s.adjustedCB !== undefined) && (
          <div className={`p-6 rounded-lg shadow-md mb-6 ${totalCB >= 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <h3 className="font-semibold mb-2">Pool Total CB</h3>
            <div className={`text-4xl font-bold ${totalCB >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatNumber(gCO2eToTonnes(totalCB))} tonnes CO₂e
            </div>
            <div className="text-sm mt-2">
              {totalCB >= 0 ?  (
                <span className="text-green-700">✅ Pool is compliant (Sum ≥ 0)</span>
              ) : (
                <span className="text-red-700">❌ Pool is non-compliant (Sum &lt; 0)</span>
              )}
            </div>
          </div>
        )}

        {/* Created Pool */}
        {createdPool && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h3 className="font-semibold text-gray-800">Pool Created:  {createdPool.poolName}</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div>
                  <div className="text-sm text-gray-600">Total CB</div>
                  <div className={`text-2xl font-bold ${createdPool.isCompliant ? 'text-green-600' : 'text-red-600'}`}>
                    {formatNumber(createdPool.totalCBTonnes)} t
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Members</div>
                  <div className="text-2xl font-bold text-gray-800">{createdPool.memberCount}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Status</div>
                  <div className="text-2xl font-bold">
                    {createdPool.isCompliant ? '✅' : '❌'}
                  </div>
                </div>
              </div>

              <h4 className="font-semibold mb-3">Members:</h4>
              <div className="space-y-2">
                {createdPool.members.map((member) => (
                  <div key={member.shipId} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                    <div className="font-medium">{member.shipId}</div>
                    <div className="flex gap-4 text-sm">
                      <div>
                        CB: <span className={`font-semibold ${member.complianceBalanceTonnes >= 0 ?  'text-green-600' : 'text-red-600'}`}>
                          {formatNumber(member.complianceBalanceTonnes)} t
                        </span>
                      </div>
                      <div>
                        Contribution: <span className="font-semibold">{member.contribution}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}