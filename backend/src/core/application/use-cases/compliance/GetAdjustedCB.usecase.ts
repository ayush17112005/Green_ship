import { IComplianceBalanceRepository } from '../../../ports/outbound/IComplianceBalanceRepository';
import { IBankingRepository } from '../../../ports/outbound/IBankingRepository';

/**
 * Get Adjusted Compliance Balance Use Case
 * 
 * Business Logic: 
 * 1. Get CB from database
 * 2. Get banking balance for the ship
 * 3. Calculate adjusted CB = CB + banked credits
 * 4. Return adjusted CB
 */

/**
 * Input DTO
 */
export interface GetAdjustedCBInput {
  shipId:  string;
  year: number;
}

/**
 * Output DTO
 */
export interface GetAdjustedCBOutput {
  success: boolean;
  message: string;
  data: {
    shipId: string;
    year:  number;
    originalCB: number;           // gCO₂e
    originalCBTonnes: number;     // tonnes
    bankingBalance: number;       // gCO₂e available to use
    bankingBalanceTonnes: number; // tonnes
    adjustedCB: number;           // gCO₂e (original + banking)
    adjustedCBTonnes: number;     // tonnes
    isCompliant: boolean;
    status: 'compliant' | 'non-compliant';
  };
}

export class GetAdjustedCBUseCase {
  
  constructor(
    private complianceBalanceRepository: IComplianceBalanceRepository,
    private bankingRepository:  IBankingRepository
  ) {}

  /**
   * Execute the use case
   */
  async execute(input: GetAdjustedCBInput): Promise<GetAdjustedCBOutput> {
    console.log(`🔍 [UseCase] GetAdjustedCB.execute() called`);
    console.log(`   Ship: ${input.shipId}, Year: ${input. year}`);

    // Validate
    this.validateInput(input);

    // Step 1: Get CB from database
    const cb = await this.complianceBalanceRepository.findByShipIdAndYear(
      input.shipId,
      input.year
    );

    if (!cb) {
      throw new Error(
        `No compliance balance found for ship ${input.shipId} in year ${input.year}`
      );
    }

    const originalCB = cb.getComplianceBalance();
    const originalCBTonnes = originalCB / 1000000;

    console.log(`   Original CB: ${originalCBTonnes.toFixed(2)} tonnes`);

    // Step 2: Get banking balance
    const bankingBalance = await this.bankingRepository.getCurrentBalance(input.shipId);
    const bankingBalanceTonnes = bankingBalance / 1000000;

    console.log(`   Banking Balance: ${bankingBalanceTonnes.toFixed(2)} tonnes`);

    // Step 3: Calculate adjusted CB
    // Adjusted CB = Original CB + Available Banking Credits
    const adjustedCB = originalCB + bankingBalance;
    const adjustedCBTonnes = adjustedCB / 1000000;
    const isCompliant = adjustedCB >= 0;

    console.log(`   Adjusted CB: ${adjustedCBTonnes.toFixed(2)} tonnes`);
    console.log(`   Status: ${isCompliant ? 'COMPLIANT ✅' : 'NON-COMPLIANT ❌'}`);

    const message = isCompliant
      ? `Ship ${input.shipId} is COMPLIANT after applying banking credits`
      : `Ship ${input.shipId} is still NON-COMPLIANT even with banking credits`;

    return {
      success: true,
      message:  message,
      data: {
        shipId: input.shipId,
        year: input.year,
        originalCB: originalCB,
        originalCBTonnes: parseFloat(originalCBTonnes.toFixed(2)),
        bankingBalance: bankingBalance,
        bankingBalanceTonnes: parseFloat(bankingBalanceTonnes.toFixed(2)),
        adjustedCB: adjustedCB,
        adjustedCBTonnes:  parseFloat(adjustedCBTonnes.toFixed(2)),
        isCompliant: isCompliant,
        status: isCompliant ? 'compliant' :  'non-compliant',
      },
    };
  }

  /**
   * Validate input
   */
  private validateInput(input: GetAdjustedCBInput): void {
    if (!input.shipId || input.shipId.trim() === '') {
      throw new Error('Ship ID is required');
    }

    if (!input.year) {
      throw new Error('Year is required');
    }

    if (input.year < 2025 || input.year > 2030) {
      throw new Error('Year must be between 2025 and 2030');
    }
  }
}