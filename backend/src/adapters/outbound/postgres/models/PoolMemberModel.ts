import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { PoolModel } from './PoolModel';

/**
 * Pool Member Database Model (TypeORM Entity)
 * 
 * Maps to 'pool_members' table in PostgreSQL
 * 
 * Represents a ship's membership in a pool
 */

@Entity('pool_members')
export class PoolMemberModel {
  
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  pool_id!: string;

  @Column({ type: 'varchar', length: 100 })
  ship_id!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  route_id?:  string;  // Optional: which route was used

  @Column({ type: 'decimal', precision: 20, scale: 2 })
  cb_before!: number;  // Compliance balance before pooling (gCO₂e)

  @Column({ type: 'decimal', precision:  20, scale: 2 })
  cb_after!: number;   // Compliance balance after pooling (gCO₂e)

  @Column({ type: 'decimal', precision: 20, scale: 2 })
  contribution! : number;  // Positive = surplus, Negative = deficit

  @CreateDateColumn()
  created_at!: Date;

  // Relationship:  Many members belong to one pool
  @ManyToOne(() => PoolModel, pool => pool.poolMembers, { onDelete: 'CASCADE' })  // ← FIXED! 
  @JoinColumn({ name: 'pool_id' })
  pool!: PoolModel;
}