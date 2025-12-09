import { Repository } from 'typeorm';
import { AppDataSource } from '../../../../infrastructure/database/connection';
import { PoolModel } from '../models/PoolModel';
import { PoolMemberModel } from '../models/PoolMemberModel'; 
import { Pool, PoolMember } from '../../../../core/domain/entities/Pool.entity';
import { IPoolRepository } from '../../../../core/ports/outbound/IPoolRepository';

/**
 * Pool Repository Implementation
 * 
 * Handles persistence of pools in PostgreSQL
 * Uses separate pool_members table for members
 */

export class PoolRepository implements IPoolRepository {
  
  private repository: Repository<PoolModel>;
  private memberRepository: Repository<PoolMemberModel>;  // ← NEW

  constructor() {
    this.repository = AppDataSource.getRepository(PoolModel);
    this.memberRepository = AppDataSource. getRepository(PoolMemberModel);  // ← NEW
  }

  /**
   * Save pool
   */
  async save(pool: Pool): Promise<Pool> {
    console.log(`💾 [PoolRepo] Saving pool: ${pool.getPoolName()}`);
    
    // Step 1: Save pool (without members)
    const poolModel = this.toModel(pool);
    const savedPoolModel = await this.repository.save(poolModel);
    
    console.log(`✅ [PoolRepo] Pool saved with ID: ${savedPoolModel.id}`);

    // Step 2: Save members to pool_members table
    const members = pool.getMembers();
    console.log(`💾 [PoolRepo] Saving ${members.length} members... `);

    for (const member of members) {
      const memberModel = new PoolMemberModel();
      memberModel.pool_id = savedPoolModel.id;
      memberModel.ship_id = member.shipId;
      memberModel.route_id = 'calculated';  // You can enhance this to track actual route
      memberModel.cb_before = member.complianceBalance;
      memberModel.cb_after = member.complianceBalance;  // After pooling allocation
      memberModel.contribution = member.complianceBalance;
      
      await this.memberRepository.save(memberModel);
      console.log(`   ✅ Saved member: ${member.shipId}`);
    }

    // Step 3: Reload pool with members
    const reloadedPool = await this.repository.findOne({
      where: { id: savedPoolModel.id },
      relations: ['poolMembers']  // Load members relationship
    });

    if (!reloadedPool) {
      throw new Error('Failed to reload pool after saving');
    }

    console.log(`✅ [PoolRepo] Pool and members saved successfully`);
    
    return this.toDomain(reloadedPool);
  }

  /**
   * Find pool by ID
   */
  async findById(id: string): Promise<Pool | null> {
    console.log(`🔍 [PoolRepo] Finding pool by ID: ${id}`);
    
    const model = await this.repository.findOne({
      where: { id },
      relations: ['poolMembers']  // ← LOAD MEMBERS
    });

    if (!model) {
      console.log(`❌ [PoolRepo] Pool not found`);
      return null;
    }

    console.log(`✅ [PoolRepo] Found pool: ${model.pool_name}`);
    
    return this.toDomain(model);
  }

  /**
   * Find pool by name
   */
  async findByName(poolName: string): Promise<Pool | null> {
    console.log(`🔍 [PoolRepo] Finding pool by name: ${poolName}`);
    
    const model = await this.repository.findOne({
      where: { pool_name: poolName },
      relations:  ['poolMembers']  // ← LOAD MEMBERS
    });

    if (!model) {
      console.log(`❌ [PoolRepo] Pool not found`);
      return null;
    }

    console.log(`✅ [PoolRepo] Found pool`);
    
    return this. toDomain(model);
  }

  /**
   * Find pools by year
   */
  async findByYear(year: number): Promise<Pool[]> {
    console. log(`🔍 [PoolRepo] Finding pools for year: ${year}`);
    
    const models = await this. repository.find({
      where: { year },
      relations: ['poolMembers'],  // ← LOAD MEMBERS
      order: { created_at: 'DESC' },
    });

    console.log(`✅ [PoolRepo] Found ${models.length} pools`);
    
    return models.map(model => this.toDomain(model));
  }

  /**
   * Find pools by ship ID
   * 
   * Now uses pool_members table JOIN instead of JSONB query
   */
  async findByShipId(shipId: string): Promise<Pool[]> {
    console.log(`🔍 [PoolRepo] Finding pools for ship: ${shipId}`);
    
    // Query using pool_members table JOIN
    const models = await this. repository
      .createQueryBuilder('pool')
      .leftJoinAndSelect('pool.poolMembers', 'member')  // JOIN pool_members
      .where('member.ship_id = :shipId', { shipId })
      .orderBy('pool.created_at', 'DESC')
      .getMany();

    console.log(`✅ [PoolRepo] Found ${models.length} pools`);
    
    return models. map(model => this.toDomain(model));
  }

  /**
   * Find all pools
   */
  async findAll(): Promise<Pool[]> {
    console.log(`🔍 [PoolRepo] Finding all pools`);
    
    const models = await this.repository.find({
      relations: ['poolMembers'],  // ← LOAD MEMBERS
      order: { created_at: 'DESC' },
    });

    console.log(`✅ [PoolRepo] Found ${models.length} pools`);
    
    return models.map(model => this.toDomain(model));
  }

  /**
   * Update pool
   */
  async update(pool: Pool): Promise<Pool> {
    console.log(`💾 [PoolRepo] Updating pool: ${pool.getPoolName()}`);
    
    const id = pool.getId();
    
    if (!id) {
      throw new Error('Cannot update pool without ID');
    }

    // Step 1: Update pool
    const poolModel = this.toModel(pool);
    poolModel.id = id;
    const updatedPoolModel = await this. repository.save(poolModel);

    // Step 2: Delete old members
    await this.memberRepository.delete({ pool_id: id });
    console.log(`🗑️ [PoolRepo] Deleted old members`);

    // Step 3: Save new members
    const members = pool.getMembers();
    console.log(`💾 [PoolRepo] Saving ${members.length} new members...`);

    for (const member of members) {
      const memberModel = new PoolMemberModel();
      memberModel. pool_id = id;
      memberModel.ship_id = member.shipId;
      memberModel.route_id = 'calculated';
      memberModel.cb_before = member.complianceBalance;
      memberModel.cb_after = member.complianceBalance;
      memberModel.contribution = member. complianceBalance;
      
      await this.memberRepository.save(memberModel);
    }

    // Step 4: Reload with members
    const reloadedPool = await this.repository.findOne({
      where: { id },
      relations: ['poolMembers']
    });

    if (!reloadedPool) {
      throw new Error('Failed to reload pool after updating');
    }
    
    console.log(`✅ [PoolRepo] Pool updated`);
    
    return this. toDomain(reloadedPool);
  }

  /**
   * Delete pool
   */
  async delete(id: string): Promise<boolean> {
    console.log(`🗑️ [PoolRepo] Deleting pool: ${id}`);
    
    // CASCADE will automatically delete pool_members due to foreign key
    const result = await this.repository.delete(id);

    const deleted = (result.affected ?? 0) > 0;
    
    console.log(`${deleted ? '✅' : '❌'} [PoolRepo] Pool ${deleted ? 'deleted' :  'not found'}`);
    
    return deleted;
  }

  /**
   * HELPER: Convert database model to domain entity
   */
  private toDomain(model: PoolModel): Pool {
    // Convert pool_members table records to PoolMember objects
    const members: PoolMember[] = model.poolMembers?.map(m => ({
      shipId: m.ship_id,
      complianceBalance: Number(m.cb_before),
      contribution: Number(m.contribution),
      contributionTonnes: Number(m.contribution) / 1000000,
    })) || [];

    return new Pool({
      id: model.id,
      poolName: model.pool_name,
      year: model. year,
      members:  members,  // ← Now from pool_members table! 
      totalCB: Number(model.total_cb),
      isCompliant: model.is_compliant,
      createdBy: model.created_by,
      createdAt: model.created_at,
      description: model.description,
    });
  }

  /**
   * HELPER: Convert domain entity to database model
   */
  private toModel(pool: Pool): PoolModel {
    const model = new PoolModel();
    
    model.pool_name = pool.getPoolName();
    model.year = pool.getYear();
    // Note: members are NOT stored in pools table anymore
    // They're stored in pool_members table
    model.total_cb = pool.getTotalCB();
    model.is_compliant = pool.getIsCompliant();
    model.created_by = pool.getCreatedBy();
    model.description = pool.getDescription();

    return model;
  }
}