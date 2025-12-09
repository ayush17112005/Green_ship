import { IComplianceBalanceRepository } from '../../../ports/outbound/IComplianceBalanceRepository';

/**
 * Get Compliance Balance Use Case
 * 
 * Business Logic:
 * 1. Retrieve saved CB from database
 * 2. If not found, return error
 * 3. Return CB details
 */

/**
 * Input DTO
 */
export interface GetComplianceBalanceInput {
  shipId: string;
  year:  number;
}

/**
 * Output DTO
 */
export interface GetComplianceBalanceOutput {
  success: boolean;
  message:  string;
  data: {
    id?:  string;
    shipId: string;
    year: number;
    complianceBalance: number;       // gCO₂e
    complianceBalanceTonnes: number; // tonnes CO₂e
    isCompliant: boolean;
    status: 'compliant' | 'non-compliant';
    createdAt?:  Date;
  };
}

export class GetComplianceBalanceUseCase {
  
  constructor(private complianceBalanceRepository: IComplianceBalanceRepository) {}

  /**
   * Execute the use case
   */
  async execute(input: GetComplianceBalanceInput): Promise<GetComplianceBalanceOutput> {
    console.log(`🔍 [UseCase] GetComplianceBalance. execute() called`);
    console.log(`   Ship:  ${input.shipId}, Year: ${input.year}`);

    // Validate
    this.validateInput(input);

    // Get CB from database
    const cb = await this.complianceBalanceRepository.findByShipIdAndYear(
      input.shipId,
      input.year
    );

    if (!cb) {
      throw new Error(
        `No compliance balance found for ship ${input. shipId} in year ${input.year}.  ` +
        `Please calculate CB first using POST /compliance/calculate-and-bank`
      );
    }

    console.log(`✅ [UseCase] Found CB record`);

    const complianceBalance = cb.getComplianceBalance();
    const complianceBalanceTonnes = complianceBalance / 1000000;
    const isCompliant = complianceBalance >= 0;

    return {
      success: true,
      message: `Compliance Balance for ${input.shipId} in ${input.year}`,
      data: {
        id: cb.getId(),
        shipId: cb. getShipId(),
        year: cb.getYear(),
        complianceBalance: complianceBalance,
        complianceBalanceTonnes: parseFloat(complianceBalanceTonnes.toFixed(2)),
        isCompliant: isCompliant,
        status: isCompliant ? 'compliant' :  'non-compliant',
      },
    };
  }

  /**
   * Validate input
   */
  private validateInput(input: GetComplianceBalanceInput): void {
    if (!input.shipId || input.shipId.trim() === '') {
      throw new Error('Ship ID is required');
    }

    if (! input.year) {
      throw new Error('Year is required');
    }

    if (input.year < 2025 || input.year > 2030) {
      throw new Error('Year must be between 2025 and 2030');
    }
  }
}