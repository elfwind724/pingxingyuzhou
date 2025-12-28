
import { ChassisDefinition, PartDefinition } from '../types';

export const CHASSIS_REGISTRY: Record<string, ChassisDefinition> = {
  'chassis_sedan_civ_01': {
    id: 'chassis_sedan_civ_01',
    name: '民用四门轿车底盘',
    description: '战前常见的家庭用车，燃油经济性尚可，但缺乏装甲防护和扩展空间。',
    base_stats: {
      weight_kg: 1250,
      drag_coefficient: 0.32,
    },
    base_capacities: {
      fuel: 45.0,
      water: 0.0, // Sedans don't have built-in water tanks
      food: 0.0,
      battery: 12.0,
    },
    grid_config: { rows: 6, cols: 4 }, // Increased size slightly
  },
  'chassis_truck_mil_heavy': {
    id: 'chassis_truck_mil_heavy',
    name: '重型军用运输底盘',
    description: '为极限环境设计的钢铁巨兽，自带饮用水循环系统，油耗惊人。',
    base_stats: {
      weight_kg: 4500,
      drag_coefficient: 0.85,
    },
    base_capacities: {
      fuel: 200.0,
      water: 50.0,
      food: 0.0,
      battery: 24.0,
    },
    grid_config: { rows: 8, cols: 5 },
  }
};

export const PART_DATABASE: Record<string, PartDefinition> = {
  // --- Core Components ---
  'engine_v6': {
    id: 'engine_v6',
    name: '锈蚀的V6引擎',
    type: 'ENGINE',
    description: '动力尚可，但有些漏油。',
    gridSize: { w: 2, h: 2 },
    base_weight_kg: 150,
    visual_color: 'bg-amber-900/40 border-amber-800',
    modifiers: {
      resource_capacity_add: { fuel: 0 },
    }
  },
  'seat_driver': {
    id: 'seat_driver',
    name: '驾驶座',
    type: 'UTILITY',
    description: '标准的织物座椅，已被磨损。',
    gridSize: { w: 2, h: 2 },
    base_weight_kg: 25,
    visual_color: 'bg-zinc-800 border-zinc-600',
  },

  // --- Storage & Tanks ---
  'mod_tank_fuel_jerry_rack': {
    id: 'mod_tank_fuel_jerry_rack',
    name: '外挂备用油箱架',
    type: 'STORAGE',
    description: '车身侧面的固定架，包含两个20升油桶。增加风阻。',
    gridSize: { w: 1, h: 2 },
    base_weight_kg: 5, // Empty weight
    visual_color: 'bg-red-900/40 border-red-800',
    modifiers: {
      resource_capacity_add: { fuel: 40.0 },
      stat_mult: { drag_coefficient: 1.05 }
    }
  },
  'mod_tank_water_pvc': {
    id: 'mod_tank_water_pvc',
    name: 'PVC车顶储水管',
    type: 'STORAGE',
    description: '黑色PVC管制作的简易储水装置。',
    gridSize: { w: 1, h: 3 },
    base_weight_kg: 8,
    visual_color: 'bg-blue-900/40 border-blue-800',
    modifiers: {
      resource_capacity_add: { water: 35.0 },
      stat_mult: { drag_coefficient: 1.02 }
    }
  },
  'mod_fridge_12v': {
    id: 'mod_fridge_12v',
    name: '车载压缩机冰箱',
    type: 'FURNITURE',
    description: '保持食物新鲜，极大延缓腐烂速度。消耗电力。',
    gridSize: { w: 2, h: 1 },
    base_weight_kg: 18,
    visual_color: 'bg-cyan-900/30 border-cyan-800',
    modifiers: {
      resource_capacity_add: { food: 20.0 },
    }
  },

  // --- COZY FURNITURE & DECOR ---
  'bed_roll': {
    id: 'bed_roll',
    name: '简易铺盖卷',
    type: 'FURNITURE',
    description: '虽然很脏，但比睡在椅子上好。',
    gridSize: { w: 2, h: 3 },
    base_weight_kg: 5,
    visual_color: 'bg-stone-700/50 border-stone-600', // Basic
  },
  'furniture_bed_comfort': {
    id: 'furniture_bed_comfort',
    name: '舒适单人床',
    type: 'FURNITURE',
    description: '虽然床垫是旧的，但铺上了干净的床单。恢复理智。',
    gridSize: { w: 2, h: 3 },
    base_weight_kg: 25,
    visual_color: 'bg-indigo-900/40 border-indigo-700',
    effects: { sanity: 1 } // Passive sanity gain when sleeping (logic pending)
  },
  'furniture_rug_warm': {
    id: 'furniture_rug_warm',
    name: '波斯风地毯',
    type: 'FURNITURE',
    description: '一块褪色的红地毯，让冰冷的金属地板多了一丝温度。',
    gridSize: { w: 2, h: 2 },
    base_weight_kg: 3,
    visual_color: 'bg-red-900/20 border-red-800/50 dashed-border', // Special visual
    isStackable: false
  },
  'furniture_armchair_worn': {
    id: 'furniture_armchair_worn',
    name: '旧皮沙发椅',
    type: 'FURNITURE',
    description: '虽然皮面开裂，但坐上去依然很软。',
    gridSize: { w: 2, h: 2 },
    base_weight_kg: 15,
    visual_color: 'bg-orange-900/30 border-orange-800',
  },
  'light_lantern_retro': {
    id: 'light_lantern_retro',
    name: '复古露营灯',
    type: 'FURNITURE',
    description: '散发着暖黄色的光芒。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 1,
    visual_color: 'bg-amber-500/20 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]',
  },
  'decor_plant_potted': {
    id: 'decor_plant_potted',
    name: '塑料盆栽',
    type: 'FURNITURE',
    description: '这是车里唯一的绿色，虽然它是假的。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 0.5,
    visual_color: 'bg-green-900/20 border-green-800',
  },
  'storage_bookshelf_makeshift': {
    id: 'storage_bookshelf_makeshift',
    name: '板条书架',
    type: 'STORAGE',
    description: '用木板条钉成的架子，放满了捡来的书和杂物。',
    gridSize: { w: 2, h: 1 },
    base_weight_kg: 10,
    visual_color: 'bg-amber-950/60 border-amber-900',
  },

  // --- Electronics ---
  'radio_lofi': {
    id: 'radio_lofi',
    name: 'Lofi 收音机',
    type: 'UTILITY',
    description: '仅能接收低保真信号的改装电台。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 2,
    visual_color: 'bg-indigo-900/50 border-indigo-500',
  },

  // --- Automation Machines ---
  'machine_furnace_small': {
    id: 'machine_furnace_small',
    name: '微型熔炉',
    type: 'UTILITY',
    description: '利用燃料将金属废料重铸为可用建材。',
    gridSize: { w: 2, h: 2 },
    base_weight_kg: 50,
    visual_color: 'bg-orange-800/40 border-orange-600',
  },
  'machine_purifier_basic': {
    id: 'machine_purifier_basic',
    name: '简易净水器',
    type: 'UTILITY',
    description: '通过蒸馏和过滤将脏水转化为饮用纯净水。',
    gridSize: { w: 1, h: 2 },
    base_weight_kg: 15,
    visual_color: 'bg-cyan-800/40 border-cyan-600',
  },

  // --- Consumables (New) ---
  'resource_water_bottle': {
    id: 'resource_water_bottle',
    name: '纯净水(2L)',
    type: 'CONSUMABLE',
    description: '未开封的瓶装水。极其珍贵。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 2,
    visual_color: 'bg-blue-500/50',
    restore: { thirst: 40 }
  },
  'resource_canned_food': {
    id: 'resource_canned_food',
    name: '军用口粮',
    type: 'CONSUMABLE',
    description: '高热量牛肉罐头。味道像纸板，但能救命。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 0.5,
    visual_color: 'bg-amber-700/50',
    restore: { hunger: 50, hp: 5 }
  },
  'resource_first_aid': {
    id: 'resource_first_aid',
    name: '急救包',
    type: 'CONSUMABLE',
    description: '包含绷带和抗生素。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 0.5,
    visual_color: 'bg-red-600/50',
    restore: { hp: 40 }
  },
  'resource_battery_pack': {
    id: 'resource_battery_pack',
    name: '电池组',
    type: 'UTILITY',
    description: '通用工业电池。',
    gridSize: { w: 1, h: 1 },
    base_weight_kg: 2,
    visual_color: 'bg-yellow-600/50',
    modifiers: { resource_capacity_add: { battery: 0 } } // Placeholder
  }
};
