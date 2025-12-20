import axios, {type AxiosInstance } from 'axios';
import type { Route } from '../../core/domain/Route';
import type { ComplianceBalance } from '../../core/domain/ComplianceBalance';
import type { BankingRecord } from '../../core/domain/BankingRecord';
import type { Pool } from '../../core/domain/Pool';
import type { IApiClient, ComparisonResult } from '../../core/ports/outbound/IApiClient';
import { API_BASE_URL } from '../../shared/constants';

/**
 * API Client Implementation (Outbound Adapter)
 * 
 * Implements IApiClient interface using Axios
 */
export class ApiClient implements IApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL:  API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // ==================== ROUTES ====================

  async getAllRoutes(): Promise<Route[]> {
    const response = await this.client.get('/routes');
    return response.data. data;
  }

  async setBaseline(routeId: string): Promise<void> {
    await this.client.post('/routes/baseline', { routeId });
  }

  async compareRoutes(year: number): Promise<ComparisonResult> {
    const response = await this.client.get(`/routes/comparison? year=${year}`);
    console.log("Compare Routes Response:", response.data);
    return response.data.data;
  }

  // ==================== COMPLIANCE ====================

  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get(`/compliance/cb? shipId=${shipId}&year=${year}`);
    return response.data. compliance;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<{
    shipId: string;
    year: number;
    originalCB: number;
    bankingBalance: number;
    adjustedCB: number;
    isCompliant: boolean;
  }> {
    const response = await this.client.get(`/compliance/adjusted-cb?shipId=${shipId}&year=${year}`);
    return response.data.data;
  }

  // ==================== BANKING ====================

  async getBankingHistory(shipId: string): Promise<BankingRecord[]> {
    const response = await this.client.get(`/banking/history?shipId=${shipId}`);
    return response.data.data;
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<void> {
    await this.client.post('/banking/bank', {
      shipId,
      year,
      amount,
    });
  }

  async applyBankedCredits(shipId: string, year: number, amount: number): Promise<void> {
    await this.client. post('/banking/borrow', {
      shipId,
      year,
      amount,
    });
  }

  // ==================== POOLING ====================

  async createPool(data: {
    poolName: string;
    year: number;
    ships: Array<{ shipId: string }>;
    createdBy?: string;
    description?:  string;
  }): Promise<Pool> {
    const response = await this.client.post('/pools', data);
    return response. data.pool;
  }

  async getPool(poolName: string): Promise<Pool> {
    const response = await this.client.get(`/pools? poolName=${poolName}`);
    return response.data.data;
  }

  async getAllPools(): Promise<Pool[]> {
    const response = await this. client.get('/pools');
    return response.data.data;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();