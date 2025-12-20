export interface Pool {
  id: string;
  poolName: string;
  year: number;
  totalCB: number;
  totalCBTonnes: number;
  isCompliant: boolean;
  memberCount: number;
  members: PoolMember[];
  status: 'compliant' | 'non-compliant';
}

export interface PoolMember {
  shipId: string;
  routeId?:  string;
  complianceBalance:  number;
  complianceBalanceTonnes:  number;
  contribution: string;  // 'surplus' or 'deficit'
}

export interface AdjustedCB {
  shipId: string;
  year: number;
  originalCB: number;
  bankingBalance: number;
  adjustedCB: number;      // originalCB + bankingBalance
  isCompliant: boolean;
}