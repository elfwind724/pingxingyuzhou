import { VehicleState, ChassisDefinition, GridItem, VehicleResources } from '../types';
import { CHASSIS_REGISTRY, PART_DATABASE } from '../data/registry';

/**
 * 重新计算载具的所有资源上限及物理属性
 * Implements logic from Section 3.1 of Whitepaper
 */
export function recalculateVehicleStats(currentVehicle: VehicleState): VehicleState {
  const chassis = CHASSIS_REGISTRY[currentVehicle.chassis_ref];
  if (!chassis) {
    console.error(`Chassis ${currentVehicle.chassis_ref} not found, returning raw state.`);
    return currentVehicle;
  }

  // 1. Initialize stats from Chassis Base
  let newStats = {
    total_weight_kg: chassis.base_stats.weight_kg,
    drag_coefficient: chassis.base_stats.drag_coefficient,
    integrity_overall: currentVehicle.stats.integrity_overall // Persist integrity
  };

  let newCapacities = {
    fuel: chassis.base_capacities.fuel,
    water: chassis.base_capacities.water,
    food: chassis.base_capacities.food,
    battery: chassis.base_capacities.battery,
  };

  // 2. Iterate through installed parts to apply modifiers
  currentVehicle.interior.forEach(partInstance => {
    const partDef = PART_DATABASE[partInstance.id];
    if (!partDef) return;

    // A. Physical Weight
    newStats.total_weight_kg += partDef.base_weight_kg;

    // B. Modifiers
    if (partDef.modifiers) {
      // Resource Caps
      if (partDef.modifiers.resource_capacity_add) {
        newCapacities.fuel += partDef.modifiers.resource_capacity_add.fuel || 0;
        newCapacities.water += partDef.modifiers.resource_capacity_add.water || 0;
        newCapacities.food += partDef.modifiers.resource_capacity_add.food || 0;
        newCapacities.battery += partDef.modifiers.resource_capacity_add.battery || 0;
      }

      // Physics Multipliers
      if (partDef.modifiers.stat_mult) {
        if (partDef.modifiers.stat_mult.drag_coefficient) {
          newStats.drag_coefficient *= partDef.modifiers.stat_mult.drag_coefficient;
        }
        if (partDef.modifiers.stat_mult.weight_kg) {
          newStats.total_weight_kg *= partDef.modifiers.stat_mult.weight_kg;
        }
      }
    }
  });

  // 3. Dynamic Fluid Weight Calculation (1L Fuel ~ 0.75kg, 1L Water ~ 1kg)
  const fluidWeight = (currentVehicle.resources.fuel.current * 0.75) +
    (currentVehicle.resources.water.current * 1.0);

  newStats.total_weight_kg += fluidWeight;

  // 4. Construct new Resource State (Preserve current values, update max)
  const newResources: VehicleResources = {
    fuel: {
      current: Math.min(currentVehicle.resources.fuel.current, newCapacities.fuel),
      max: newCapacities.fuel
    },
    water: {
      current: Math.min(currentVehicle.resources.water.current, newCapacities.water),
      max: newCapacities.water
    },
    food: {
      current: Math.min(currentVehicle.resources.food.current, newCapacities.food),
      max: newCapacities.food
    },
    battery: {
      current: Math.min(currentVehicle.resources.battery.current, newCapacities.battery),
      max: newCapacities.battery
    },
  };

  return {
    ...currentVehicle,
    stats: newStats,
    resources: newResources
  };
}

/**
 * Factory to create a fresh vehicle instance
 */
export function createVehicle(chassisId: string, name: string): VehicleState {
  const chassis = CHASSIS_REGISTRY[chassisId];

  // Default parts for a basic sedan
  const defaultParts: GridItem[] = [
    { instanceId: 'p_seat', ...PART_DATABASE['seat_driver'], x: 0, y: 0, integrity: 1.0 },
    { instanceId: 'p_engine', ...PART_DATABASE['engine_v6'], x: 1, y: 0, integrity: 0.8 },
    { instanceId: 'p_radio', ...PART_DATABASE['radio_lofi'], x: 2, y: 1, integrity: 0.9 },
  ];

  const rawVehicle: VehicleState = {
    instance_id: `v_${Date.now()}`,
    name,
    chassis_ref: chassisId,
    stats: {
      total_weight_kg: chassis.base_stats.weight_kg,
      drag_coefficient: chassis.base_stats.drag_coefficient,
      integrity_overall: 1.0
    },
    resources: {
      fuel: { current: 20, max: 0 }, // Will be calc'd
      water: { current: 0, max: 0 },
      food: { current: 0, max: 0 },
      battery: { current: 10, max: 0 },
    },
    interior: defaultParts,
    speed: 0,
    mileage: 1240.5
  };

  return recalculateVehicleStats(rawVehicle);
}