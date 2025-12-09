import { Request, Response, NextFunction } from 'express';

// Import use cases
import { CalculateAndBankSurplusUseCase } from '../../../../core/application/use-cases/compliance/CalculateAndBankSurplus.usecase';
import { GetComplianceBalanceUseCase } from '../../../../core/application/use-cases/compliance/GetComplianceBalance.usecase';
import { GetAdjustedCBUseCase } from '../../../../core/application/use-cases/compliance/GetAdjustedCB.usecase';

// Import repositories
import { RouteRepository } from '../../../outbound/postgres/repositories/RouteRepository';
import { BankingRepository } from '../../../outbound/postgres/repositories/BankingRepository';
import { ComplianceBalanceRepository } from '../../../outbound/postgres/repositories/ComplianceBalanceRepository';

/**
 * Compliance Controller
 * 
 * Handles HTTP requests for compliance-related operations. 
 * 
 * Responsibilities:
 * - Parse HTTP request (query params, body)
 * - Call appropriate use case
 * - Format HTTP response
 * - Handle HTTP errors
 */

export class ComplianceController {
  
  // Use cases
  private calculateAndBankSurplusUseCase: CalculateAndBankSurplusUseCase;
  private getComplianceBalanceUseCase: GetComplianceBalanceUseCase;
  private getAdjustedCBUseCase: GetAdjustedCBUseCase;

  /**
   * Constructor
   * 
   * Creates instances of use cases with repositories
   */
  constructor() {
    // Create repository instances
    const routeRepository = new RouteRepository();
    const bankingRepository = new BankingRepository();
    const complianceBalanceRepository = new ComplianceBalanceRepository();

    // Create use cases with repositories
    this.calculateAndBankSurplusUseCase = new CalculateAndBankSurplusUseCase(
      routeRepository,
      bankingRepository,
      complianceBalanceRepository
    );
    
    this.getComplianceBalanceUseCase = new GetComplianceBalanceUseCase(
      complianceBalanceRepository
    );
    
    this.getAdjustedCBUseCase = new GetAdjustedCBUseCase(
      complianceBalanceRepository,
      bankingRepository
    );
  }

  /**
   * GET /api/compliance/cb? shipId=SHIP001&year=2025&routeId=R001
   * Calculate Compliance Balance (WITHOUT auto-banking)
   * 
   * Query Parameters:
   * - shipId (required): Ship identifier
   * - year (required): Compliance year (2025-2030)
   * - routeId (optional): Specific route to use
   */
  async calculateCB(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('🌐 [Controller] GET /api/compliance/cb called');
      
      // Parse query parameters
      const shipId = req.query.shipId as string;
      const yearParam = req.query.year as string;
      const routeId = req.query.routeId as string | undefined;

      // Validate required parameters
      if (!shipId) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: shipId',
          example: '/api/compliance/cb?shipId=SHIP001&year=2025',
        });
        return;
      }

      if (!yearParam) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: year',
          example: '/api/compliance/cb?shipId=SHIP001&year=2025',
        });
        return;
      }

      // Parse year to number
      const year = parseInt(yearParam);

      if (isNaN(year)) {
        res.status(400).json({
          success: false,
          error: 'Year must be a number',
          example: '/api/compliance/cb?shipId=SHIP001&year=2025',
        });
        return;
      }

      console.log(`📊 [Controller] Calculating CB for ship:  ${shipId}, year: ${year} (NO auto-banking)`);

      // Call use case with autoBankSurplus=false
      const result = await this.calculateAndBankSurplusUseCase.execute({
        shipId,
        year,
        routeId,
        autoBankSurplus: false,  // ← Disable auto-banking for this endpoint
      });

      console.log(`✅ [Controller] CB calculated successfully`);

      res.status(200).json(result);
      
    } catch (error:  any) {
      console.error('❌ [Controller] Error in calculateCB:', error);
      
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to calculate compliance balance',
      });
    }
  }

  /**
   * POST /api/compliance/calculate-and-bank
   * Calculate CB and automatically bank surplus
   * 
   * Body: 
   * {
   *   "shipId": "SHIP001",
   *   "year":  2025,
   *   "routeId": "R001"  // optional
   * }
   */
  async calculateAndBankSurplus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('🌐 [Controller] POST /api/compliance/calculate-and-bank called');
      
      const { shipId, year, routeId } = req.body;

      // Validate required fields
      if (!shipId) {
        res.status(400).json({
          success: false,
          error: 'Missing required field: shipId',
        });
        return;
      }

      if (!year) {
        res.status(400).json({
          success: false,
          error: 'Missing required field: year',
        });
        return;
      }

      console.log(`🧮 [Controller] Calculating CB and auto-banking for ship: ${shipId}, year: ${year}`);

      // Call use case with autoBankSurplus=true (default)
      const result = await this.calculateAndBankSurplusUseCase.execute({
        shipId,
        year,
        routeId,
        autoBankSurplus: true,  // ← Enable auto-banking for this endpoint
      });

      console.log(`✅ [Controller] Process complete`);

      res.status(200).json(result);
      
    } catch (error: any) {
      console.error('❌ [Controller] Error in calculateAndBankSurplus:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to calculate and bank surplus',
      });
    }
  }

  /**
   * GET /api/compliance/saved-cb? shipId=SHIP001&year=2025
   * Get saved Compliance Balance from database
   * 
   * Query Parameters:
   * - shipId (required): Ship identifier
   * - year (required): Compliance year (2025-2030)
   */
  async getSavedComplianceBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('🌐 [Controller] GET /api/compliance/saved-cb called');
      
      const shipId = req.query.shipId as string;
      const yearParam = req.query.year as string;

      if (!shipId) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: shipId',
        });
        return;
      }

      if (! yearParam) {
        res.status(400).json({
          success: false,
          error:  'Missing required parameter: year',
        });
        return;
      }

      const year = parseInt(yearParam);

      if (isNaN(year)) {
        res.status(400).json({
          success: false,
          error: 'Year must be a number',
        });
        return;
      }

      console.log(`🔍 [Controller] Getting saved CB for ship: ${shipId}, year: ${year}`);

      const result = await this.getComplianceBalanceUseCase.execute({
        shipId,
        year,
      });

      console.log(`✅ [Controller] Retrieved saved CB`);

      res.status(200).json(result);
      
    } catch (error: any) {
      console.error('❌ [Controller] Error in getSavedComplianceBalance:', error);
      res.status(400).json({
        success: false,
        error: error.message || 'Failed to get compliance balance',
      });
    }
  }

  /**
   * GET /api/compliance/adjusted-cb?shipId=SHIP001&year=2025
   * Get Adjusted Compliance Balance (CB + banking credits)
   * 
   * Query Parameters:
   * - shipId (required): Ship identifier
   * - year (required): Compliance year (2025-2030)
   */
  async getAdjustedCB(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      console.log('🌐 [Controller] GET /api/compliance/adjusted-cb called');
      
      const shipId = req.query.shipId as string;
      const yearParam = req. query.year as string;

      if (!shipId) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter:  shipId',
        });
        return;
      }

      if (!yearParam) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: year',
        });
        return;
      }

      const year = parseInt(yearParam);

      if (isNaN(year)) {
        res.status(400).json({
          success: false,
          error: 'Year must be a number',
        });
        return;
      }

      console.log(`🔍 [Controller] Getting adjusted CB for ship: ${shipId}, year: ${year}`);

      const result = await this.getAdjustedCBUseCase. execute({
        shipId,
        year,
      });

      console.log(`✅ [Controller] Retrieved adjusted CB`);

      res.status(200).json(result);
      
    } catch (error: any) {
      console.error('❌ [Controller] Error in getAdjustedCB:', error);
      res.status(400).json({
        success: false,
        error: error. message || 'Failed to get adjusted CB',
      });
    }
  }
}

// Export singleton instance
export default new ComplianceController();