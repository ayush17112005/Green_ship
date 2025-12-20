export interface ComplianceBalance {
  shipId: string;
  year: number;
  routeId: string;
  complianceBalance: number;           // gCO₂e
  complianceBalanceTonnes: number;     // tonnes CO₂e
  isCompliant: boolean;
  status: 'compliant' | 'non-compliant';
  energyInScope: number;
  ghgTarget: number;
  ghgActual: number;
}

export interface AdjustedCB {
  shipId: string;
  year: number;
  originalCB: number;
  originalCBTonnes: number;
  bankingBalance: number;
  bankingBalanceTonnes: number;
  adjustedCB: number;
  adjustedCBTonnes:  number;
  isCompliant:  boolean;
  status: 'compliant' | 'non-compliant';
}