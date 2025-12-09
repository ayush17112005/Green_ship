import { ComplianceBalance } from '../../domain/entities/ComplianceBalance.entity';

/**
 * Compliance Balance Repository Interface (Port)
 * 
 * Contract for compliance balance persistence operations. 
 */

export interface IComplianceBalanceRepository {
  
  /**
   * Save a compliance balance record
   * 
   * @param cb - ComplianceBalance entity
   * @returns Promise with saved ComplianceBalance
   */
  save(cb: ComplianceBalance): Promise<ComplianceBalance>;

  /**
   * Find CB by ship ID and year
   * 
   * @param shipId - Ship identifier
   * @param year - Year
   * @returns Promise with ComplianceBalance or null
   */
  findByShipIdAndYear(shipId: string, year: number): Promise<ComplianceBalance | null>;

  /**
   * Find all CB records for a ship
   * 
   * @param shipId - Ship identifier
   * @returns Promise with array of ComplianceBalance
   */
  findByShipId(shipId: string): Promise<ComplianceBalance[]>;

  /**
   * Get all compliance records
   * 
   * @returns Promise with all ComplianceBalance records
   */
  findAll(): Promise<ComplianceBalance[]>;

  /**
   * Update existing CB record
   * 
   * @param cb - ComplianceBalance with changes
   * @returns Promise with updated ComplianceBalance
   */
  update(cb: ComplianceBalance): Promise<ComplianceBalance>;

  /**
   * Delete CB record
   * 
   * @param id - CB UUID
   * @returns Promise with boolean
   */
  delete(id: string): Promise<boolean>;
}