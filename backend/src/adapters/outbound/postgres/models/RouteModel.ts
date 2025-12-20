import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

/**
 * Route Database Model
 * 
 * This represents how routes are stored in PostgreSQL.
 * TypeORM will auto-create the table from this class!
 * 
 * @Entity - Tells TypeORM this is a database table
 * @Column - Tells TypeORM this is a column in the table
 */

// Table name will be 'routes'
@Entity('routes')
export class RouteModel {

  // Primary key - auto-generated UUID
  @PrimaryGeneratedColumn('uuid')
  id!: string;  

  // Route identifier (like R001, R002)
  @Column({ type: 'varchar', length: 50, unique: true })
  route_id!: string;  

  @Column({ type: 'varchar', length: 50 })
  ship_id!: string;

  // Type of vessel (Container, Tanker, etc.)
  @Column({ type: 'varchar', length: 50 })
  vessel_type!: string;  

  // Type of fuel (HFO, LNG, MGO)
  @Column({ type: 'varchar', length: 50 })
  fuel_type!: string;  

  // Year of route (e.g., 2024, 2025)
  @Column({ type: 'int' })
  year!: number;  

  // GHG Intensity in gCO₂e/MJ
  @Column({ type: 'decimal', precision: 10, scale: 4 })
  ghg_intensity!: number;  

  // Fuel consumption in tonnes
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  fuel_consumption!: number;  

  // Distance in kilometers
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  distance!: number;  

  // Is this the baseline route?
  @Column({ type: 'boolean', default: false })
  is_baseline!: boolean; 

  // When was this record created?
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at!: Date;  

  // When was this record last updated?
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at!: Date; 
}