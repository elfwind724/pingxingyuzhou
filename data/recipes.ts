import { Recipe } from '../types';

export const RECIPE_DB: Recipe[] = [
    // --- TIER 0: HAND CRAFTING / SIMPLE COOKING ---
    {
        id: 'r_clean_water',
        name: '过滤净化水',
        resultId: 'drink_purified_water',
        resultCount: 1,
        category: 'cooking',
        stationTier: 0,
        skills: [{ type: 'survival', level: 1 }],
        ingredients: [
            { itemId: 'drink_dirty_water', count: 1 },
            { itemId: 'mat_rag', count: 1 } // improvised filter
        ],
        timeCostMinutes: 10,
        description: '使用布条简单过滤并煮沸脏水。'
    },
    {
        id: 'r_cook_meat',
        name: '烤肉 (Cook Meat)',
        resultId: 'food_cooked_meat',
        resultCount: 1,
        category: 'cooking',
        stationTier: 0,
        skills: [{ type: 'cooking', level: 1 }],
        ingredients: [
            { itemId: 'food_raw_meat', count: 1 }
        ],
        timeCostMinutes: 20,
        description: '将生肉烤熟以安全食用。'
    },
    {
        id: 'r_rice_gruel',
        name: '热白粥',
        resultId: 'food_rice_gruel',
        resultCount: 1,
        category: 'cooking',
        stationTier: 0,
        skills: [{ type: 'cooking', level: 1 }],
        ingredients: [
            { itemId: 'food_rice', count: 1 },
            { itemId: 'drink_purified_water', count: 1 }
        ],
        timeCostMinutes: 30,
        description: '用纯净水煮的稀饭，虽然没有味道，但很暖和。'
    },
    {
        id: 'r_flatbread',
        name: '死面饼',
        resultId: 'food_flatbread',
        resultCount: 2,
        category: 'cooking',
        stationTier: 0,
        skills: [{ type: 'cooking', level: 1 }],
        ingredients: [
            { itemId: 'food_flour', count: 2 },
            { itemId: 'drink_purified_water', count: 1 }
        ],
        timeCostMinutes: 30,
        description: '简单的水和面粉混合烤制，口感很硬。'
    },
    {
        id: 'r_bandage_imp',
        name: '简易绷带',
        resultId: 'med_bandage',
        resultCount: 1,
        category: 'survival',
        stationTier: 0,
        skills: [{ type: 'first_aid', level: 0 }],
        ingredients: [
            { itemId: 'mat_rag', count: 2 },
            { itemId: 'drink_dirty_water', count: 1 } // to wash it?
        ],
        timeCostMinutes: 5,
        description: '撕开旧衣服做成的应急止血带。'
    },
    {
        id: 'r_shiv',
        name: '磨尖的废铁 (Shiv)',
        resultId: 'tool_screwdriver', // Placeholder for a simple tool
        resultCount: 1,
        category: 'survival',
        stationTier: 0,
        skills: [{ type: 'mechanics', level: 1 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 2 },
            { itemId: 'mat_duct_tape', count: 1 }
        ],
        timeCostMinutes: 15,
        description: '虽然粗糙，但勉强能用来拧螺丝或防身。'
    },
    {
        id: 'r_workbench_basic',
        name: '简易工作台',
        resultId: 'part_workbench_basic',
        resultCount: 1,
        category: 'mechanics',
        stationTier: 0,
        skills: [{ type: 'mechanics', level: 1 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 4 },
            { itemId: 'mat_plastic_chunks', count: 2 },
            { itemId: 'mat_duct_tape', count: 1 }
        ],
        timeCostMinutes: 60,
        description: '【重要】制造核心。制作后必须在[物品]页安装到车内，才能解锁高级配方。'
    },
    {
        id: 'r_repair_kit',
        name: '车辆维修包',
        resultId: 'item_repair_kit',
        resultCount: 1,
        category: 'mechanics',
        stationTier: 0,
        skills: [{ type: 'mechanics', level: 1 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 3 },
            { itemId: 'mat_plastic_chunks', count: 1 },
            { itemId: 'mat_duct_tape', count: 1 }
        ],
        tools: [{ quality: 1, consumed: false }],
        timeCostMinutes: 30,
        description: '一组可以修复车身和底盘损伤的工具和材料。'
    },

    // --- TIER 1: BASIC WORKBENCH / ADVANCED COOKING ---
    {
        id: 'r_veg_soup',
        name: '蔬菜清汤',
        resultId: 'food_veg_soup',
        resultCount: 1,
        category: 'cooking',
        stationTier: 1,
        skills: [{ type: 'cooking', level: 2 }],
        ingredients: [
            { itemId: 'food_veg_dried', count: 2 },
            { itemId: 'drink_purified_water', count: 1 },
            { itemId: 'food_spices', count: 1 }
        ],
        timeCostMinutes: 40,
        description: '加了调料的蔬菜汤，能有效补充维生素和理智。'
    },
    {
        id: 'r_stew_deluxe',
        name: '末日乱炖',
        resultId: 'food_stew_deluxe',
        resultCount: 1,
        category: 'cooking',
        stationTier: 1,
        skills: [{ type: 'cooking', level: 3 }],
        ingredients: [
            { itemId: 'food_raw_meat', count: 1 },
            { itemId: 'food_veg_dried', count: 1 },
            { itemId: 'food_spices', count: 1 },
            { itemId: 'drink_purified_water', count: 1 }
        ],
        timeCostMinutes: 60,
        description: '极具满足感的一餐，甚至能稍微治愈心灵创伤。'
    },
    {
        id: 'r_battery_refurb',
        name: '翻新电池组',
        resultId: 'resource_battery_pack',
        resultCount: 1,
        category: 'electronics',
        stationTier: 1,
        skills: [{ type: 'electronics', level: 2 }],
        ingredients: [
            { itemId: 'mat_electronics', count: 3 },
            { itemId: 'mat_scrap_metal', count: 1 },
            { itemId: 'mat_plastic_chunks', count: 2 }
        ],
        tools: [{ quality: 1, consumed: false }], // Needs screwdriver
        energyCost: 2.0, // Uses car power to charge
        timeCostMinutes: 60,
        description: '将几个坏掉的电池芯重新焊接组合。需要消耗车辆电力充电。'
    },
    {
        id: 'r_rain_catcher',
        name: '雨水收集器',
        resultId: 'part_rain_catcher',
        resultCount: 1,
        category: 'survival',
        stationTier: 1,
        skills: [{ type: 'survival', level: 2 }],
        ingredients: [
            { itemId: 'mat_plastic_chunks', count: 4 },
            { itemId: 'mat_duct_tape', count: 2 },
            { itemId: 'mat_rag', count: 1 } // filter
        ],
        timeCostMinutes: 90,
        description: '安装在车顶的集水装置，下雨时可自动补充水箱。'
    },
    {
        id: 'r_snare_trap',
        name: '电子捕兽夹',
        resultId: 'part_snare_trap',
        resultCount: 1,
        category: 'survival',
        stationTier: 1,
        skills: [{ type: 'survival', level: 3 }, { type: 'electronics', level: 1 }],
        ingredients: [
            { itemId: 'mat_copper_wire', count: 3 },
            { itemId: 'mat_scrap_metal', count: 2 },
            { itemId: 'resource_battery_pack', count: 1 }
        ],
        timeCostMinutes: 120,
        description: '通电的陷阱，可以在野外行驶时自动捕捉小动物。'
    },
    {
        id: 'r_craft_crowbar',
        name: '重型撬棍',
        resultId: 'tool_wrench', // Placeholder icon
        resultCount: 1,
        category: 'mechanics',
        stationTier: 1,
        skills: [{ type: 'mechanics', level: 2 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 5 },
            { itemId: 'mat_duct_tape', count: 2 }
        ],
        timeCostMinutes: 45,
        description: '坚固的撬棍，可以打开大部分门锁。'
    },

    // --- COZY DECOR RECIPES ---
    {
        id: 'r_decor_rug',
        name: '拼接地毯',
        resultId: 'furniture_rug_warm',
        resultCount: 1,
        category: 'survival',
        stationTier: 0,
        skills: [{ type: 'survival', level: 1 }],
        ingredients: [
            { itemId: 'mat_rag', count: 5 },
            { itemId: 'mat_duct_tape', count: 1 }
        ],
        timeCostMinutes: 30,
        description: '用搜集来的各种旧布料缝制而成的地毯，虽然颜色不一，但很暖和。'
    },
    {
        id: 'r_decor_lantern',
        name: '复古露营灯',
        resultId: 'light_lantern_retro',
        resultCount: 1,
        category: 'electronics',
        stationTier: 1,
        skills: [{ type: 'electronics', level: 1 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 1 },
            { itemId: 'mat_electronics', count: 1 },
            { itemId: 'mat_plastic_chunks', count: 1 }
        ],
        timeCostMinutes: 45,
        description: '修复了一个旧时代的露营灯，换上了LED灯芯。'
    },
    {
        id: 'r_decor_bookshelf',
        name: '板条书架',
        resultId: 'storage_bookshelf_makeshift',
        resultCount: 1,
        category: 'survival',
        stationTier: 1,
        skills: [{ type: 'mechanics', level: 1 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 3 }, // Using scrap metal as wood substitute/frame
            { itemId: 'mat_plastic_chunks', count: 2 }
        ],
        timeCostMinutes: 60,
        description: '稍微像样一点的储物空间。'
    },
    // --- AUTOMATION MACHINES ---
    {
        id: 'r_machine_furnace',
        name: '微型熔炉',
        resultId: 'machine_furnace_small',
        resultCount: 1,
        category: 'mechanics',
        stationTier: 1,
        skills: [{ type: 'mechanics', level: 2 }],
        ingredients: [
            { itemId: 'mat_scrap_metal', count: 10 },
            { itemId: 'mat_electronics', count: 2 },
            { itemId: 'mat_duct_tape', count: 2 }
        ],
        timeCostMinutes: 120,
        description: '自动化设备。可以将金属废料持续重铸为更有用的材料。'
    },
    {
        id: 'r_machine_purifier',
        name: '简易净水器',
        resultId: 'machine_purifier_basic',
        resultCount: 1,
        category: 'survival',
        stationTier: 1,
        skills: [{ type: 'survival', level: 2 }],
        ingredients: [
            { itemId: 'mat_plastic_chunks', count: 5 },
            { itemId: 'mat_rag', count: 5 },
            { itemId: 'mat_scrap_metal', count: 2 }
        ],
        timeCostMinutes: 90,
        description: '自动化设备。将脏水缓慢转化为纯净水。'
    }
];
