import { ComplianceBalance } from '../../../domain/entities/ComplianceBalance.entity';
import { BankingRecord } from '../../../domain/entities/BankingRecord.entity';
import { IRouteRepository } from '../../../ports/outbound/IRouteRepository';
import { IBankingRepository } from '../../../ports/outbound/IBankingRepository';
import { IComplianceBalanceRepository } from '../../../ports/outbound/IComplianceBalanceRepository';

/**
 * Calculate Compliance Balance Use Case
 * 
 * Business Logic:
 * 1. Get route data for the ship
 * 2. Calculate Compliance Balance (CB)
 * 3. Save CB to database
 * 4. (OPTIONAL) If autoBankSurplus=true AND surplus exists, automatically bank it
 * 5. Return CB details and banking status
 * 
 * This is a UNIFIED use case that handles both: 
 * - Simple CB calculation
 * - CB calculation with auto-banking
 */

/**
 * Input DTO
 */
export interface CalculateAndBankSurplusInput {
  shipId: string;
  year: number;
  routeId?: string;           // Optional:  use specific route
  autoBankSurplus?: boolean;  // Optional:  auto-bank surplus if true (default:  true)
}

/**
 * Output DTO
 */
export interface CalculateAndBankSurplusOutput {
  success: boolean;
  message:  string;
  
  // Compliance Balance details
  compliance:  {
    shipId: string;
    year:  number;
    routeId:  string;
    energyInScope: number;
    fuelConsumption: number;
    ghgTarget: number;
    ghgActual: number;
    complianceBalance: number;
    complianceBalanceTonnes: number;
    isCompliant: boolean;
    status: 'compliant' | 'non-compliant';
  };
  
  // Banking details (if surplus was banked)
  banking?: {
    banked: boolean;
    surplusAmount: number;
    surplusTonnes: number;
    previousBalance: number;
    newBalance: number;
    previousBalanceTonnes: number;
    newBalanceTonnes: number;
    transactionId?:  string;
    description: string;
  };
  
  // Deficit details (if no surplus)
  deficit?: {
    amount: number;
    amountTonnes: number;
    penalty: number;
  };
}

export class CalculateAndBankSurplusUseCase {
  
  constructor(
    private routeRepository: IRouteRepository,
    private bankingRepository: IBankingRepository,
    private complianceBalanceRepository: IComplianceBalanceRepository
  ) {}

  /**
   * Execute the use case
   */
  async execute(input: CalculateAndBankSurplusInput): Promise<CalculateAndBankSurplusOutput> {
    console.log(`🧮 [UseCase] CalculateAndBankSurplus.execute() called`);
    console.log(`   Ship:  ${input.shipId}, Year: ${input.year}`);
    console.log(`   Auto-bank surplus: ${input.autoBankSurplus !== false ?  'YES' : 'NO'}`);

    // Validate input
    this.validateInput(input);

    // Default autoBankSurplus to true if not specified
    const shouldAutoBankSurplus = input.autoBankSurplus !== false;

    // Step 1: Get route data
    let route;
    
    if (input.routeId) {
      console.log(`🔍 [UseCase] Finding route:  ${input.routeId}`);
      route = await this.routeRepository.findByRouteId(input.routeId);
      
      if (!route) {
        throw new Error(`Route ${input.routeId} not found`);
      }
    } else {
      console.log(`🔍 [UseCase] Using baseline route`);
      route = await this.routeRepository.findBaselineByShip(input.shipId, input.year);
      
      if (!route) {
        throw new Error('No baseline route found.  Please set a baseline route first.');
      }
    }

    console.log(`✅ [UseCase] Using route: ${route.getRouteId()}`);

    // Step 2: Calculate Compliance Balance
    console.log(`📊 [UseCase] Calculating Compliance Balance...`);
    
    const cb = ComplianceBalance.createFromRoute(
      input.shipId,
      input.year,
      route.getFuelConsumption(),
      route.getGHGIntensity(),
      1.0
    );

    const complianceBalance = cb.getComplianceBalance();
    const complianceBalanceTonnes = complianceBalance / 1000000;
    const isCompliant = cb.isCompliant();

    console.log(`   CB:  ${complianceBalanceTonnes.toFixed(2)} tonnes CO₂e`);
    console.log(`   Status: ${isCompliant ?  'COMPLIANT ✅' : 'NON-COMPLIANT ❌'}`);

    // Step 3: Save CB to database
    console.log(`💾 [UseCase] Saving CB to database...`);
    await this.complianceBalanceRepository.save(cb);
    console.log(`✅ [UseCase] CB saved to ship_compliance table`);

    // Step 4: Check if there's surplus AND if auto-banking is enabled
    if (cb.hasSurplus() && shouldAutoBankSurplus) {
      const surplusAmount = cb.getSurplusAmount();
      const surplusTonnes = surplusAmount / 1000000;

      console.log(`💰 [UseCase] Surplus detected: ${surplusTonnes.toFixed(2)} tonnes`);
      console.log(`🏦 [UseCase] Auto-banking surplus... `);

      // Get current banking balance
      const currentBalance = await this.bankingRepository.getCurrentBalance(input.shipId);
      const previousBalanceTonnes = currentBalance / 1000000;

      console.log(`   Previous banking balance: ${previousBalanceTonnes.toFixed(2)} tonnes`);

      // Create banking transaction
      const bankingRecord = BankingRecord.createBankTransaction(
        input.shipId,
        input.year,
        surplusAmount,
        currentBalance,
        `Auto-banked surplus from ${input.year} compliance calculation`
      );

      // Save to database
      const savedRecord = await this.bankingRepository.save(bankingRecord);

      const newBalance = savedRecord.getRemainingBalance();
      const newBalanceTonnes = newBalance / 1000000;

      console.log(`   New banking balance: ${newBalanceTonnes. toFixed(2)} tonnes`);
      console.log(`✅ [UseCase] Surplus auto-banked successfully! `);

      const message = `Ship ${input.shipId} is COMPLIANT with a surplus of ${surplusTonnes.toFixed(2)} tonnes CO₂e. ` +
                     `Surplus has been automatically banked.  New banking balance: ${newBalanceTonnes.toFixed(2)} tonnes CO₂e.`;

      return {
        success: true,
        message:  message,
        compliance: {
          shipId: input.shipId,
          year: input.year,
          routeId: route.getRouteId(),
          energyInScope: cb.getEnergyInScope(),
          fuelConsumption: route.getFuelConsumption(),
          ghgTarget: cb.getGHGTarget(),
          ghgActual: cb.getGHGActual(),
          complianceBalance: complianceBalance,
          complianceBalanceTonnes: parseFloat(complianceBalanceTonnes.toFixed(2)),
          isCompliant: true,
          status: 'compliant',
        },
        banking: {
          banked: true,
          surplusAmount: surplusAmount,
          surplusTonnes: parseFloat(surplusTonnes.toFixed(2)),
          previousBalance: currentBalance,
          newBalance: newBalance,
          previousBalanceTonnes: parseFloat(previousBalanceTonnes.toFixed(2)),
          newBalanceTonnes: parseFloat(newBalanceTonnes.toFixed(2)),
          transactionId:  savedRecord.getId(),
          description: savedRecord.getDescription() || '',
        },
      };

    } else if (cb.hasSurplus() && !shouldAutoBankSurplus) {
      // Surplus exists but auto-banking is disabled
      const surplusAmount = cb.getSurplusAmount();
      const surplusTonnes = surplusAmount / 1000000;

      console.log(`💰 [UseCase] Surplus detected: ${surplusTonnes.toFixed(2)} tonnes`);
      console.log(`ℹ️ [UseCase] Auto-banking disabled - surplus NOT banked`);

      const message = `Ship ${input.shipId} is COMPLIANT with a surplus of ${surplusTonnes.toFixed(2)} tonnes CO₂e. ` +
                     `You can manually bank this surplus if desired.`;

      return {
        success: true,
        message: message,
        compliance: {
          shipId: input.shipId,
          year: input.year,
          routeId: route.getRouteId(),
          energyInScope:  cb.getEnergyInScope(),
          fuelConsumption: route.getFuelConsumption(),
          ghgTarget: cb.getGHGTarget(),
          ghgActual: cb. getGHGActual(),
          complianceBalance: complianceBalance,
          complianceBalanceTonnes: parseFloat(complianceBalanceTonnes.toFixed(2)),
          isCompliant: true,
          status: 'compliant',
        },
        banking: {
          banked: false,
          surplusAmount: surplusAmount,
          surplusTonnes: parseFloat(surplusTonnes.toFixed(2)),
          previousBalance:  0,
          newBalance:  0,
          previousBalanceTonnes: 0,
          newBalanceTonnes:  0,
          description: 'Surplus not banked (auto-banking disabled)',
        },
      };

    } else {
      // Ship has deficit
      const deficitAmount = cb.getDeficitAmount();
      const deficitTonnes = deficitAmount / 1000000;
      const penalty = cb.calculatePenalty();

      console.log(`❌ [UseCase] Deficit detected: ${deficitTonnes.toFixed(2)} tonnes`);
      console.log(`   Penalty: €${penalty.toFixed(2)}`);

      const message = `Ship ${input.shipId} is NON-COMPLIANT with a deficit of ${deficitTonnes.toFixed(2)} tonnes CO₂e. ` +
                     `Potential penalty: €${penalty.toFixed(2)}. Consider using banked credits or joining a pool.`;

      return {
        success: true,
        message: message,
        compliance: {
          shipId: input.shipId,
          year: input.year,
          routeId: route.getRouteId(),
          energyInScope: cb.getEnergyInScope(),
          fuelConsumption: route.getFuelConsumption(),
          ghgTarget: cb.getGHGTarget(),
          ghgActual:  cb.getGHGActual(),
          complianceBalance:  complianceBalance,
          complianceBalanceTonnes:  parseFloat(complianceBalanceTonnes.toFixed(2)),
          isCompliant: false,
          status: 'non-compliant',
        },
        deficit: {
          amount:  deficitAmount,
          amountTonnes: parseFloat(deficitTonnes.toFixed(2)),
          penalty: parseFloat(penalty.toFixed(2)),
        },
      };
    }
  }

  /**
   * Validate input
   */
  private validateInput(input: CalculateAndBankSurplusInput): void {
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