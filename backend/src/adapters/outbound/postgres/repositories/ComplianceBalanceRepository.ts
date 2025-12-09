import { Repository } from 'typeorm';
import { AppDataSource } from '../../../../infrastructure/database/connection';
import { ComplianceBalanceModel } from '../models/ComplianceBalanceModel';
import { ComplianceBalance } from '../../../../core/domain/entities/ComplianceBalance.entity';
import { IComplianceBalanceRepository } from '../../../../core/ports/outbound/IComplianceBalanceRepository';

/**
 * Compliance Balance Repository Implementation
 * 
 * Adapter that connects domain logic to PostgreSQL
 */

export class ComplianceBalanceRepository implements IComplianceBalanceRepository {
  
  private repository: Repository<ComplianceBalanceModel>;

  constructor() {
    this.repository = AppDataSource.getRepository(ComplianceBalanceModel);
  }

  async save(cb: ComplianceBalance): Promise<ComplianceBalance> {
    const model = this.toModel(cb);
    const savedModel = await this.repository. save(model);
    return this.toDomain(savedModel);
  }

  async findByShipIdAndYear(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const model = await this.repository.findOne({
      where: { ship_id: shipId, year:  year }
    });

    if (!model) {
      return null;
    }

    return this.toDomain(model);
  }

  async findByShipId(shipId: string): Promise<ComplianceBalance[]> {
    const models = await this.repository.find({
      where: { ship_id: shipId },
      order: { year: 'ASC' }
    });

    return models.  map(model => this.toDomain(model));
  }

  async findAll(): Promise<ComplianceBalance[]> {
    const models = await this.repository.find();
    return models. map(model => this.toDomain(model));
  }

  async update(cb: ComplianceBalance): Promise<ComplianceBalance> {
    const id = cb.getId();
    
    if (!id) {
      throw new Error('Cannot update ComplianceBalance without ID');
    }

    const model = this.toModel(cb);
    model.id = id;

    const updatedModel = await this.repository.  save(model);
    return this.toDomain(updatedModel);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.  affected !== null && result. affected !== undefined && result.affected > 0);
  }

  /**
   * Convert database model to domain entity
   */
  private toDomain(model: ComplianceBalanceModel): ComplianceBalance {
    return new ComplianceBalance({
      id: model. id,
      shipId: model.ship_id,
      year: model.year,
      energyInScope: Number(model. energy_in_scope),
      ghgTarget: Number(model. ghg_target),
      ghgActual: Number(model. ghg_actual),
      multiplier: 1.0,
      complianceBalance: Number(model.cb_gco2eq),
    });
  }

  /**
   * Convert domain entity to database model
   */
  private toModel(cb: ComplianceBalance): ComplianceBalanceModel {
    const model = new ComplianceBalanceModel();
    
    model.ship_id = cb.getShipId();
    model.year = cb. getYear();
    model.route_id = 'calculated';  // You can enhance this to track actual route ID
    model.energy_in_scope = cb.getEnergyInScope();
    model.ghg_target = cb.getGHGTarget();
    model.ghg_actual = cb.getGHGActual();
    model.cb_gco2eq = cb.getComplianceBalance();

    return model;
  }
}