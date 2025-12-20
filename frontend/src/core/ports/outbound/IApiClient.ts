import type { Route } from '../../domain/Route';
import type { ComplianceBalance } from '../../domain/ComplianceBalance';
import type { BankingRecord } from '../../domain/BankingRecord';
import type { Pool } from '../../domain/Pool';

/**
 * Outbound Port - API Client Interface
 * 
 * Defines contract for external API communication
 */

// Comparison result type
export interface ComparisonResult {
  baseline: Route | null;
  target: number;
  year: number;
  comparisons: [];
}

export interface IApiClient {
  // Routes
  getAllRoutes(): Promise<Route[]>;
  setBaseline(routeId: string): Promise<void>;
  compareRoutes(year: number): Promise<ComparisonResult>;
  
  // Compliance
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<{ 
    shipId: string;
    year: number;
    originalCB: number;
    bankingBalance: number;
    adjustedCB: number;
    isCompliant: boolean;
  }>;
  
  // Banking
  getBankingHistory(shipId: string): Promise<BankingRecord[]>;
  bankSurplus(shipId: string, year: number, amount: number): Promise<void>;
  applyBankedCredits(shipId: string, year: number, amount: number): Promise<void>;
  
  // Pooling
  createPool(data: {
    poolName: string;
    year: number;
    ships: Array<{ shipId: string }>;
    createdBy?:  string;
    description?: string;
  }): Promise<Pool>;
  getPool(poolName: string): Promise<Pool>;
  getAllPools(): Promise<Pool[]>;
}