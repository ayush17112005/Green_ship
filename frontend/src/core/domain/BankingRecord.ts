export interface BankingRecord {
  id: string;
  shipId:  string;
  transactionType: 'BANK' | 'BORROW';
  amount: number;
  remainingBalance: number;
  year: number;
  description?:  string;
  createdAt:  string;
}

export interface BankingKPI {
  cb_before: number;      // CB before banking
  applied: number;         // Amount banked/borrowed
  cb_after: number;        // CB after banking
}