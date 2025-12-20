import { AppDataSource } from '../connection';
import { RouteModel } from '../../../adapters/outbound/postgres/models/RouteModel';

/**
 * Seed Routes
 * 
 * Adds sample routes to database for testing
 */

export async function seedRoutes() {
  console.log('🌱 Seeding routes...');

  const routeRepository = AppDataSource.getRepository(RouteModel);

  // Check if routes already exist
  const existingCount = await routeRepository.count();
  
  if (existingCount > 0) {
    console.log(`✅ Routes already seeded (${existingCount} routes exist)`);
    return;
  }

  // Create sample routes
 const routes = [
    // ==================== SHIP001 - Container Ship (Singapore → Rotterdam) ====================
    {
      route_id: 'R001',
      ship_id:  'SHIP001',
      vessel_type: 'Container Ship',
      fuel_type: 'HFO',  // Heavy Fuel Oil (baseline - high emissions)
      year: 2024,
      ghg_intensity: 91.16,  // Above FuelEU target (89.34)
      fuel_consumption: 5200,
      distance: 12500,
      is_baseline: true,  // Current baseline route
    },
    {
      route_id: 'R002',
      ship_id: 'SHIP001',
      vessel_type: 'Container Ship',
      fuel_type:  'VLSFO',  // Very Low Sulfur Fuel Oil (slightly better)
      year: 2024,
      ghg_intensity: 89.80,
      fuel_consumption: 5100,
      distance: 12500,
      is_baseline: false,
    },
    {
      route_id: 'R003',
      ship_id:  'SHIP001',
      vessel_type: 'Container Ship',
      fuel_type: 'LNG',  // Liquefied Natural Gas (much better!)
      year: 2024,
      ghg_intensity: 74.50,  // Well below target
      fuel_consumption: 4800,
      distance: 12500,
      is_baseline: false,
    },

    // ==================== SHIP002 - Bulk Carrier (Australia → China) ====================
    {
      route_id: 'R004',
      ship_id: 'SHIP002',
      vessel_type: 'Bulk Carrier',
      fuel_type:  'HFO',
      year: 2024,
      ghg_intensity: 93.50,  // Non-compliant
      fuel_consumption: 4500,
      distance: 8500,
      is_baseline: true,
    },
    {
      route_id: 'R005',
      ship_id:  'SHIP002',
      vessel_type: 'Bulk Carrier',
      fuel_type: 'MGO',  // Marine Gas Oil (better)
      year: 2024,
      ghg_intensity: 88.20,  // Compliant! 
      fuel_consumption: 4200,
      distance: 8500,
      is_baseline: false,
    },

    // ==================== SHIP003 - Tanker (Middle East → Europe) ====================
    {
      route_id: 'R006',
      ship_id: 'SHIP003',
      vessel_type: 'Oil Tanker',
      fuel_type: 'HFO',
      year: 2025,
      ghg_intensity:  95.20,  // High emissions
      fuel_consumption: 6800,
      distance: 9800,
      is_baseline: true,
    },
    {
      route_id: 'R007',
      ship_id:  'SHIP003',
      vessel_type: 'Oil Tanker',
      fuel_type: 'LNG',
      year: 2025,
      ghg_intensity: 78.30,  // Much better
      fuel_consumption: 6200,
      distance: 9800,
      is_baseline: false,
    },
    {
      route_id:  'R008',
      ship_id: 'SHIP003',
      vessel_type: 'Oil Tanker',
      fuel_type: 'Methanol',  // Green fuel! 
      year: 2025,
      ghg_intensity: 65.40,  // Excellent! 
      fuel_consumption: 7200,  // Higher consumption but lower emissions
      distance: 9800,
      is_baseline: false,
    },

    // ==================== SHIP004 - RoRo Vessel (Europe Short Sea) ====================
    {
      route_id: 'R009',
      ship_id: 'SHIP004',
      vessel_type: 'RoRo',
      fuel_type: 'MGO',
      year: 2025,
      ghg_intensity: 87.60,  // Compliant
      fuel_consumption: 2800,
      distance: 4500,
      is_baseline: true,
    },
    {
      route_id: 'R010',
      ship_id:  'SHIP004',
      vessel_type: 'RoRo',
      fuel_type: 'LNG',
      year: 2025,
      ghg_intensity: 72.10,  // Very good
      fuel_consumption: 2600,
      distance: 4500,
      is_baseline: false,
    },

    // ==================== SHIP005 - Chemical Tanker (Intra-Asia) ====================
    {
      route_id: 'R011',
      ship_id: 'SHIP005',
      vessel_type: 'Chemical Tanker',
      fuel_type:  'VLSFO',
      year:  2025,
      ghg_intensity: 90.50,  // Slightly non-compliant
      fuel_consumption: 3400,
      distance: 5200,
      is_baseline:  true,
    },
    {
      route_id: 'R012',
      ship_id: 'SHIP005',
      vessel_type: 'Chemical Tanker',
      fuel_type: 'Biofuel Blend',  // 30% biofuel
      year: 2025,
      ghg_intensity: 82.80,  // Good reduction
      fuel_consumption: 3500,
      distance: 5200,
      is_baseline: false,
    },

    // ==================== SHIP006 - Container Ship (Trans-Pacific) ====================
    {
      route_id: 'R013',
      ship_id: 'SHIP006',
      vessel_type: 'Ultra Large Container Ship',
      fuel_type: 'HFO',
      year: 2025,
      ghg_intensity: 89.10,  // Just compliant
      fuel_consumption: 8900,
      distance: 18000,  // Long route
      is_baseline: true,
    },
    {
      route_id: 'R014',
      ship_id: 'SHIP006',
      vessel_type: 'Ultra Large Container Ship',
      fuel_type:  'LNG',
      year: 2025,
      ghg_intensity: 73.20,  // Excellent
      fuel_consumption: 8200,
      distance: 18000,
      is_baseline: false,
    },
    {
      route_id:  'R015',
      ship_id: 'SHIP006',
      vessel_type: 'Ultra Large Container Ship',
      fuel_type: 'Ammonia',  // Future green fuel
      year: 2025,
      ghg_intensity:  58.50,  // Outstanding!
      fuel_consumption: 9500,
      distance: 18000,
      is_baseline: false,
    },
  ];


  // Save to database
  await routeRepository.save(routes);

  console.log(`✅ Seeded ${routes.length} routes successfully!`);
}