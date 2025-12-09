import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

/**
 * Ship Compliance Database Model (TypeORM Entity)
 * 
 * Maps to 'ship_compliance' table in PostgreSQL
 * 
 * Stores calculated Compliance Balance records with calculation details
 */

@Entity('ship_compliance')
export class ComplianceBalanceModel {
  
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  ship_id!: string;

  @Column({ type: 'int' })
  year!: number;

  @Column({ type: 'varchar', length: 50 })
  route_id!: string;

  @Column({ type: 'decimal', precision: 20, scale: 2 })
  energy_in_scope!: number;  // MJ

  @Column({ type:  'decimal', precision: 10, scale: 4 })
  ghg_target!: number;  // gCO₂e/MJ (FuelEU target)

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  ghg_actual!: number;  // gCO₂e/MJ (actual intensity)

  @Column({ type: 'decimal', precision: 20, scale: 2 })
  cb_gco2eq! : number;  // Compliance Balance in gCO₂e

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}