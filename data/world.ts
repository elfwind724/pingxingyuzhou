
import { WorldNode, LootTable, SearchContainer, BiomeType, MajorNodeDefinition } from '../types';
import { calculateBearing } from '../utils/geoPhysics';

// --- THE GRAND ROUTE: WUHAN TO MOSCOW ---
export const MAJOR_ROUTE_NODES: MajorNodeDefinition[] = [
    {
        id: 'node_wuhan_start',
        name: '武汉·长江大桥',
        realName: 'Wuhan',
        description: '一切的起点。长江干涸的河床上长满了红色的苔藓。',
        geo: { lat: 30.5489, lng: 114.2880 },
        biome: 'BRIDGE'
    },
    {
        id: 'node_xiangyang',
        name: '襄阳壁垒',
        realName: 'Xiangyang',
        description: '古城墙被现代化的自动防御炮塔加固。这里是中原最后的防线。',
        geo: { lat: 32.0082, lng: 112.1225 },
        biome: 'URBAN'
    },
    {
        id: 'node_xian',
        name: '长安废墟',
        realName: "Xi'an",
        description: '兵马俑坑似乎被某种生物占据了。巨大的地下城入口就在大雁塔旁。',
        geo: { lat: 34.3416, lng: 108.9398 },
        biome: 'URBAN'
    },
    {
        id: 'node_lanzhou',
        name: '兰州重工带',
        realName: 'Lanzhou',
        description: '黄河沿岸的化工厂还在喷吐着绿色的烟雾。这里的空气带有甜味。',
        geo: { lat: 36.0611, lng: 103.8343 },
        biome: 'INDUSTRIAL'
    },
    {
        id: 'node_jiayuguan',
        name: '嘉峪关·西门',
        realName: 'Jiayuguan',
        description: '长城的尽头。再往西，就是无尽的辐射荒漠。',
        geo: { lat: 39.8167, lng: 98.2833 },
        biome: 'DESERT'
    },
    {
        id: 'node_urumqi',
        name: '乌鲁木齐风暴中心',
        realName: 'Urumqi',
        description: '这里常年刮着时速200公里的沙尘暴。需要在地下掩体中交易。',
        geo: { lat: 43.8256, lng: 87.6168 },
        biome: 'DESERT'
    },
    {
        id: 'node_almaty',
        name: '阿拉木图苹果园',
        realName: 'Almaty',
        description: '虽然城市破败，但周围的变异苹果树结出了发光的果实。',
        geo: { lat: 43.2220, lng: 76.8512 },
        biome: 'STEPPE'
    },
    {
        id: 'node_astana',
        name: '阿斯塔纳尖塔',
        realName: 'Astana',
        description: '那些未来主义的建筑现在看起来像是外星人的墓碑。寒风刺骨。',
        geo: { lat: 51.1694, lng: 71.4491 },
        biome: 'SNOW_PLAINS'
    },
    {
        id: 'node_moscow',
        name: '莫斯科·红场',
        realName: 'Moscow',
        description: '旅途的终点。克里姆林宫的红星依然闪耀，但也可能只是某种辐射光辉。',
        geo: { lat: 55.7558, lng: 37.6173 },
        biome: 'SNOW_PLAINS'
    }
];

// Resource IDs starting with 'resource_' are handled specially in store.ts
export const LOOT_TABLES: Record<string, LootTable> = {
  'roadside_debris': {
      id: 'roadside_debris',
      items: [
          { id: 'resource_water_bottle', chance: 0.4, min: 1, max: 2 }, 
          { id: 'food_energy_bar', chance: 0.3, min: 1, max: 2 },
          { id: 'mat_scrap_metal', chance: 0.4, min: 1, max: 3 }, 
          { id: 'mat_plastic_chunks', chance: 0.3, min: 1, max: 2 }, 
          { id: 'resource_fuel_10', chance: 0.15, min: 1, max: 1 },
          { id: 'food_veg_dried', chance: 0.2, min: 1, max: 2 },
          { id: 'relic_usb', chance: 0.05, min: 1, max: 1 }, 
      ]
  },
  'common_mechanical': {
    id: 'common_mechanical',
    items: [
        { id: 'mod_tank_fuel_jerry_rack', chance: 0.1, min: 1, max: 1 },
        { id: 'tool_wrench', chance: 0.1, min: 1, max: 1 }, 
        { id: 'mat_scrap_metal', chance: 0.6, min: 2, max: 5 },
        { id: 'mat_copper_wire', chance: 0.3, min: 1, max: 3 },
        { id: 'part_workbench_basic', chance: 0.05, min: 1, max: 1 },
        { id: 'resource_fuel_10', chance: 0.4, min: 1, max: 1 }, 
        { id: 'resource_battery_pack', chance: 0.3, min: 1, max: 2 },
    ]
  },
  'medical_supplies': {
    id: 'medical_supplies',
    items: [
         { id: 'bed_roll', chance: 0.1, min: 1, max: 1 },
         { id: 'resource_water_bottle', chance: 0.6, min: 1, max: 3 }, 
         { id: 'mat_rag', chance: 0.4, min: 1, max: 4 },
         { id: 'resource_first_aid', chance: 0.3, min: 1, max: 2 }, 
         { id: 'med_bandage', chance: 0.5, min: 1, max: 3 },
    ]
  },
  'residential_supplies': {
    id: 'residential_supplies',
    items: [
        { id: 'bed_roll', chance: 0.2, min: 1, max: 1 },
        { id: 'radio_lofi', chance: 0.2, min: 1, max: 1 },
        { id: 'mat_electronics', chance: 0.3, min: 1, max: 2 }, 
        { id: 'tool_screwdriver', chance: 0.2, min: 1, max: 1 }, 
        { id: 'resource_canned_food', chance: 0.5, min: 1, max: 3 }, 
        { id: 'resource_water_bottle', chance: 0.5, min: 1, max: 3 }, 
        { id: 'food_hot_dry_noodles_stale', chance: 0.3, min: 1, max: 2 },
        { id: 'food_rice', chance: 0.4, min: 2, max: 5 }, 
        { id: 'food_flour', chance: 0.4, min: 2, max: 4 }, 
        { id: 'food_spices', chance: 0.2, min: 1, max: 2 },
        { id: 'relic_photo', chance: 0.1, min: 1, max: 1 }, 
    ]
  },
  'high_tech_ruins': {
      id: 'high_tech_ruins',
      items: [
          { id: 'mat_electronics', chance: 0.8, min: 2, max: 5 },
          { id: 'mat_copper_wire', chance: 0.6, min: 2, max: 4 },
          { id: 'resource_battery_pack', chance: 0.4, min: 1, max: 2 },
          { id: 'mod_fridge_12v', chance: 0.05, min: 1, max: 1 },
      ]
  }
};

// Initial state now only includes the start and the first immediate connection
// The rest are generated or revealed
export const INITIAL_NODES: Record<string, WorldNode> = {
  'node_wuhan_start': {
    id: 'node_wuhan_start',
    name: '武汉·长江大桥',
    realName: 'Wuhan Yangtze River Bridge',
    description: '昔日宏伟的长江大桥，如今只有狂风呼啸。桥面上堆满了废弃车辆，锈蚀的钢筋像肋骨一样刺向天空。',
    geo: { lat: 30.5489, lng: 114.2880 },
    sector: 'BRIDGE',
    type: 'BRIDGE',
    visited: true,
    hazardLevel: 0.1,
    containers: [
      { id: 'c_start_car', name: '侧翻的警车', type: 'LOCKER', lootTableId: 'roadside_debris', difficulty: 0, isSearched: false }
    ],
    connections: ['node_hospital'], // Initial branch
    roadCondition: 0.8,
    isMajorHub: true
  },
  'node_hospital': {
    id: 'node_hospital',
    name: '同济废墟',
    realName: 'Tongji Hospital',
    description: '这座曾经救死扶伤的建筑现在散发着福尔马林和腐烂的气息。墙壁上满是求救的涂鸦。',
    geo: { lat: 30.5746, lng: 114.2625 },
    sector: 'HANKOU',
    type: 'HOSPITAL',
    visited: false,
    hazardLevel: 0.8,
    containers: [
       { id: 'c_hosp_desk', name: '分诊台柜子', type: 'LOCKER', lootTableId: 'medical_supplies', difficulty: 1, isSearched: false },
       { id: 'c_hosp_amb', name: '废弃救护车', type: 'CRATE', lootTableId: 'medical_supplies', difficulty: 2, isSearched: false }
    ],
    npcIds: ['npc_doctor_li'],
    connections: ['node_wuhan_start'],
    roadCondition: 0.5
  }
};

export const generateProceduralNode = (
    sourceNode: WorldNode, 
    latOffset: number, 
    lngOffset: number, 
    targetGeo?: { lat: number, lng: number },
    targetBiome?: BiomeType
): WorldNode => {
    const id = `node_gen_${Date.now()}_${Math.random().toString(36).substr(2,5)}`;
    const types: BiomeType[] = ['URBAN', 'WILDERNESS', 'HIGHWAY', 'COMMERCIAL'];
    
    // Bias biome based on target route region
    let finalType = types[Math.floor(Math.random() * types.length)];
    if (targetBiome && Math.random() < 0.4) {
        finalType = targetBiome;
    }
    
    // Bias towards target if provided
    let finalLatOffset = latOffset;
    let finalLngOffset = lngOffset;

    if (targetGeo) {
        // Calculate bearing to target
        const bearing = calculateBearing(sourceNode.geo.lat, sourceNode.geo.lng, targetGeo.lat, targetGeo.lng);
        // Add random variation (+/- 45 deg) to keep it interesting but generally correct
        const variation = (Math.random() - 0.5) * 90; 
        const rad = (bearing + variation - 90) * (Math.PI / 180); // Correct for math coords (0 is right) vs map coords (0 is up)
        
        // Step size approx 0.05 degrees (~5km) - 0.1 degrees (~10km)
        const distScale = 0.05 + Math.random() * 0.05;
        finalLatOffset = Math.sin(rad) * distScale * 10; 
        finalLngOffset = Math.cos(rad) * distScale * 10;
    }

    return {
        id,
        name: `区域 ${id.slice(-4).toUpperCase()}`,
        realName: 'Unknown Sector',
        description: '这片区域在地图上没有标记。路面状况不明。',
        geo: { 
            lat: sourceNode.geo.lat + (finalLatOffset * 0.1), 
            lng: sourceNode.geo.lng + (finalLngOffset * 0.1) 
        },
        sector: 'OUTSKIRTS',
        type: finalType,
        visited: false,
        hazardLevel: 0.2 + Math.random() * 0.5,
        containers: [
            { id: `c_${id}_1`, name: '路边废墟', type: 'CRATE', lootTableId: 'roadside_debris', difficulty: 1, isSearched: false }
        ],
        connections: [sourceNode.id],
        roadCondition: 0.3 + Math.random() * 0.6
    };
};
