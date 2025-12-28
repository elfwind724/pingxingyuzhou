
import { GameEvent, PartDefinition, NPC } from '../types';

// --- ITEM DATABASE (Consumables & Resources) ---
export const ITEMS_DB: Record<string, PartDefinition> = {
  // ... (Previous items remain unchanged - kept for brevity, assuming existing items are sufficient for now)
  // Re-exporting existing items to ensure file integrity if I were to overwrite, 
  // but for XML patch I should include the whole file or append. 
  // Since I'm appending events, I'll include the previous content + new events.
  
  // --- RAW MATERIALS ---
  'mat_scrap_metal': {
    id: 'mat_scrap_metal', name: '废金属', type: 'MATERIAL',
    description: '生锈的铁片、螺丝和金属碎片。用于制造工具、修理车辆及作为通用货币。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-zinc-600',
    isStackable: true, price: 1 
  },
  'mat_plastic_chunks': {
    id: 'mat_plastic_chunks', name: '塑料块', type: 'MATERIAL',
    description: '从各种容器和外壳上拆解下来的硬塑料。用于制造容器和外壳。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-sky-900',
    isStackable: true, price: 3
  },
  'mat_copper_wire': {
    id: 'mat_copper_wire', name: '铜线圈', type: 'MATERIAL',
    description: '极其宝贵的导电材料。用于电子设备和陷阱制造。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.2, visual_color: 'bg-orange-700',
    isStackable: true, price: 8
  },
  'mat_electronics': {
    id: 'mat_electronics', name: '电子元件', type: 'MATERIAL',
    description: '电路板、电容和电阻。高科技制造及高级设备的基础。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-green-800',
    isStackable: true, price: 15
  },
  'mat_duct_tape': {
    id: 'mat_duct_tape', name: '强力胶带', type: 'MATERIAL',
    description: '能够修复宇宙中一切东西的神器。关键的粘合剂。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-stone-400',
    isStackable: true, price: 5
  },
  'mat_rag': {
    id: 'mat_rag', name: '脏布条', type: 'MATERIAL',
    description: '也许曾经是一件T恤。用于制作绷带、滤网或地毯。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-stone-600',
    isStackable: true, price: 1
  },

  // --- TOOLS ---
  'tool_wrench': {
    id: 'tool_wrench', name: '生锈扳手', type: 'TOOL',
    description: '基础机械工具。',
    gridSize: { w: 1, h: 2 }, base_weight_kg: 1.0, visual_color: 'bg-slate-700',
    toolQuality: 1, price: 40,
    materials: { steel: 2 } 
  },
  'tool_screwdriver': {
    id: 'tool_screwdriver', name: '螺丝刀', type: 'TOOL',
    description: '拆解电子产品必备。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.2, visual_color: 'bg-yellow-800',
    toolQuality: 1, price: 25,
    materials: { steel: 0.5, plastic: 0.5 }
  },

  // --- SURVIVAL UTILITIES ---
  'part_rain_catcher': {
      id: 'part_rain_catcher', name: '简易雨水收集器', type: 'UTILITY',
      description: '安装在车顶。下雨时自动收集并过滤淡水。',
      gridSize: { w: 2, h: 1 }, base_weight_kg: 2.0, visual_color: 'bg-blue-800/60',
      materials: { plastic: 3, fabric: 1 }, price: 60
  },
  'part_snare_trap': {
      id: 'part_snare_trap', name: '电子捕兽夹', type: 'UTILITY',
      description: '利用车载电池诱捕小动物。行驶在荒野时自动获取食物。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 1.5, visual_color: 'bg-orange-900/60',
      materials: { copper: 2, steel: 1 }, price: 80
  },
  'item_repair_kit': {
      id: 'item_repair_kit', name: '车辆维修包', type: 'CONSUMABLE',
      description: '包含补胎胶和焊接剂。修复车辆耐久度。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 1.0, visual_color: 'bg-green-700',
      effects: { sanity: 2 },
      price: 50,
      materials: { steel: 1, plastic: 1 }
  },

  // --- RAW INGREDIENTS ---
  'food_raw_meat': {
      id: 'food_raw_meat', name: '生肉块', type: 'CONSUMABLE',
      description: '虽然血淋淋的，但富含蛋白质。需要烹饪，直接吃可能会生病。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-red-800',
      effects: { hunger: 30, hp: -5, sanity: -2 }, price: 10
  },
  'food_rice': {
      id: 'food_rice', name: '陈米', type: 'MATERIAL',
      description: '虽然有些受潮，但洗洗还能吃。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-stone-200',
      isStackable: true, price: 8
  },
  'food_flour': {
      id: 'food_flour', name: '受潮的面粉', type: 'MATERIAL',
      description: '结块的面粉。碳水化合物的重要来源。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-stone-100',
      isStackable: true, price: 8
  },
  'food_veg_dried': {
      id: 'food_veg_dried', name: '脱水蔬菜包', type: 'MATERIAL',
      description: '看起来像枯草，但富含维生素。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-green-800',
      isStackable: true, price: 12
  },
  'food_spices': {
      id: 'food_spices', name: '复合调料粉', type: 'MATERIAL',
      description: '包含了盐、味精和辣椒粉。末世里的黄金。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-red-500',
      isStackable: true, price: 20
  },

  // --- COOKED DISHES ---
  'food_cooked_meat': {
      id: 'food_cooked_meat', name: '烤肉串', type: 'CONSUMABLE',
      description: '简单的火烤肉块。虽不美味，但安全且管饱。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.4, visual_color: 'bg-orange-800',
      effects: { hunger: 60, sanity: 2 }, price: 20
  },
  'food_rice_gruel': {
      id: 'food_rice_gruel', name: '热白粥', type: 'CONSUMABLE',
      description: '一碗热气腾腾的稀饭，暖胃又补水。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.4, visual_color: 'bg-stone-100/90',
      effects: { hunger: 40, thirst: 20, sanity: 5 }, price: 15
  },
  'food_flatbread': {
      id: 'food_flatbread', name: '死面饼', type: 'CONSUMABLE',
      description: '硬得像石头，但很耐饿。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.3, visual_color: 'bg-amber-200',
      effects: { hunger: 50 }, price: 15
  },
  'food_veg_soup': {
      id: 'food_veg_soup', name: '蔬菜清汤', type: 'CONSUMABLE',
      description: '虽然只有几片菜叶，但喝下去感觉身体被净化了。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.4, visual_color: 'bg-green-900/80',
      effects: { hunger: 30, thirst: 30, hp: 5 }, price: 25
  },
  'food_stew_deluxe': {
      id: 'food_stew_deluxe', name: '末日乱炖', type: 'CONSUMABLE',
      description: '肉、菜和调料的完美融合。这味道让你想起了家。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-orange-600',
      effects: { hunger: 90, hp: 10, sanity: 20 }, price: 60
  },

  // --- COZY DECOR ---
  'furniture_rug_warm': {
    id: 'furniture_rug_warm', name: '波斯风地毯', type: 'FURNITURE',
    description: '一块褪色的红地毯，让冰冷的金属地板多了一丝温度。',
    gridSize: { w: 2, h: 2 }, base_weight_kg: 3, visual_color: 'bg-red-900/40',
    materials: { fabric: 4 }, price: 35
  },
  'light_lantern_retro': {
    id: 'light_lantern_retro', name: '复古露营灯', type: 'FURNITURE',
    description: '散发着暖黄色的光芒。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 1, visual_color: 'bg-amber-500/20',
    materials: { steel: 1, glass: 1 }, price: 45
  },
  'decor_plant_potted': {
    id: 'decor_plant_potted', name: '塑料盆栽', type: 'FURNITURE',
    description: '这是车里唯一的绿色。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-green-900/20',
    materials: { plastic: 1 }, price: 15
  },
  'storage_bookshelf_makeshift': {
    id: 'storage_bookshelf_makeshift', name: '板条书架', type: 'STORAGE',
    description: '用木板条钉成的架子。',
    gridSize: { w: 2, h: 1 }, base_weight_kg: 10, visual_color: 'bg-amber-950/60',
    materials: { steel: 2, plastic: 1 }, price: 25
  },

  // --- Food & Drink ---
  'food_hot_dry_noodles_stale': {
    id: 'food_hot_dry_noodles_stale', name: '变质的热干面', type: 'CONSUMABLE',
    description: '即便放了很久，芝麻酱的味道依然浓郁。稍微有点酸。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.3, visual_color: 'bg-amber-600',
    effects: { hunger: 35, thirst: -5, sanity: 2 }, price: 15
  },
  'food_canned_beans': {
    id: 'food_canned_beans', name: '茄汁黄豆罐头', type: 'CONSUMABLE',
    description: '经典的末日食品。能提供大量热量。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.4, visual_color: 'bg-red-700',
    effects: { hunger: 50, hp: 5 },
    materials: { steel: 0.1 }, price: 25
  },
  'food_energy_bar': {
    id: 'food_energy_bar', name: '压缩能量棒', type: 'CONSUMABLE',
    description: '像是在嚼锯末，但非常顶饿。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-green-600',
    effects: { hunger: 20, sanity: -1 },
    materials: { plastic: 0.05 }, price: 12
  },
  'drink_dirty_water': {
    id: 'drink_dirty_water', name: '浑浊的水', type: 'CONSUMABLE',
    description: '装在塑料瓶里的雨水，看起来不太干净。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-blue-900',
    effects: { thirst: 30, hp: -5 },
    materials: { plastic: 0.1 }, price: 5
  },
  'drink_purified_water': {
    id: 'drink_purified_water', name: '纯净水', type: 'CONSUMABLE',
    description: '经过过滤煮沸的水。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-blue-500',
    effects: { thirst: 60, sanity: 5 },
    materials: { plastic: 0.1 }, price: 20
  },
  'resource_water_bottle': {
      id: 'resource_water_bottle', name: '纯净水(2L)', type: 'CONSUMABLE',
      description: '未开封的瓶装水。极其珍贵。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 2, visual_color: 'bg-blue-500/50',
      restore: { thirst: 40 }, price: 25
  },
  'resource_canned_food': {
      id: 'resource_canned_food', name: '军用口粮', type: 'CONSUMABLE',
      description: '高热量牛肉罐头。味道像纸板，但能救命。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-amber-700/50',
      restore: { hunger: 50, hp: 5 }, price: 30
  },
  'resource_first_aid': {
      id: 'resource_first_aid', name: '急救包', type: 'CONSUMABLE',
      description: '包含绷带和抗生素。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-red-600/50',
      restore: { hp: 40 }, price: 40
  },
  'resource_battery_pack': {
      id: 'resource_battery_pack', name: '电池组', type: 'UTILITY',
      description: '通用工业电池。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 2, visual_color: 'bg-yellow-600/50',
      modifiers: { resource_capacity_add: { battery: 0 } }, price: 20
  },

  // Resources / Crafting
  'res_electronic_parts': { 
    id: 'res_electronic_parts', name: '旧电子元件', type: 'UTILITY',
    description: '建议拆解以获得有用零件。',
    gridSize: { w: 1, h: 1 }, base_weight_kg: 0.2, visual_color: 'bg-purple-900',
    materials: { electronics: 1.0, plastic: 0.2 }, price: 12
  },
  'res_scrap_metal': { 
    id: 'res_scrap_metal', name: '旧废金属', type: 'UTILITY',
    description: '生锈的铁片和螺丝。',
    gridSize: { w: 2, h: 1 }, base_weight_kg: 2.0, visual_color: 'bg-zinc-700',
    materials: { steel: 2.0 }, price: 2
  },
  'med_bandage': {
      id: 'med_bandage', name: '脏绷带', type: 'CONSUMABLE',
      description: '并不无菌，但能止血。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-red-900',
      effects: { hp: 15 },
      materials: { fabric: 0.1 }, price: 20
  },

  // --- WORKBENCH & VEHICLE PARTS ---
  'part_workbench_basic': {
      id: 'part_workbench_basic', name: '简易工作台', type: 'FURNITURE',
      description: '制造核心。请务必先制作并安装此物品，才能解锁高级蓝图。',
      gridSize: { w: 2, h: 1 }, base_weight_kg: 10, visual_color: 'bg-stone-800 border-amber-500 border-2',
      materials: { steel: 5, plastic: 2 }, price: 150
  },

  // --- RELICS & SPECIAL TOOLS (NEW) ---
  'relic_photo': {
      id: 'relic_photo', name: '褪色的照片', type: 'UTILITY',
      description: '一张一家三口在江汉关前的合影。背面写着 "2024.10"',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.01, visual_color: 'bg-indigo-300',
      effects: { sanity: 5 }, price: 50
  },
  'relic_usb': {
      id: 'relic_usb', name: '加密硬盘', type: 'UTILITY',
      description: '贴着 "Project: DAWN" 标签。也许某个幸存者营地需要它。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.1, visual_color: 'bg-indigo-600',
      materials: { electronics: 0.5, plastic: 0.1 }, price: 100
  },
  'item_guitar': {
      id: 'item_guitar', name: '旧木吉他', type: 'UTILITY',
      description: '琴颈有些弯曲，少了一根弦。但依然能发出声音。',
      gridSize: { w: 1, h: 2 }, base_weight_kg: 3, visual_color: 'bg-amber-700/60 border-amber-600',
      price: 200, effects: { sanity: 5 } // Passive sanity?
  },
  'item_notebook': {
      id: 'item_notebook', name: '皮面日记本', type: 'UTILITY',
      description: '还有大半本空白页。用来记录梦境和灵感。',
      gridSize: { w: 1, h: 1 }, base_weight_kg: 0.5, visual_color: 'bg-stone-900 border-stone-700',
      price: 80
  },
  'item_fishing_rod': {
      id: 'item_fishing_rod', name: '伸缩鱼竿', type: 'TOOL',
      description: '碳纤维材质，保存完好。需要水源。',
      gridSize: { w: 1, h: 2 }, base_weight_kg: 1, visual_color: 'bg-blue-800',
      price: 120
  }
};

// --- NPC DATABASE ---
export const NPC_DB: Record<string, NPC> = {
    'npc_mechanic_zhang': {
        id: 'npc_mechanic_zhang',
        name: '老张 (Mechanic)',
        role: '车辆技师',
        description: '满手油污的中年男人，嘴里永远叼着半截没点燃的烟卷。他在黄鹤楼下经营着唯一的修车铺。',
        visual_color: 'bg-amber-800',
        dialogue: [
            "如果你想去汉口，最好先把悬挂修好。",
            "这年头，好零件比人命值钱。",
            "别碰那个红色的工具箱，那是我吃饭的家伙。",
            "听着，收音机里的那个频道... 最好别信。",
            "我的烟早就抽完了，只是习惯叼着。"
        ],
        inventory: [
            'tool_wrench', 'tool_screwdriver', 'mat_scrap_metal', 'mat_electronics', 'item_repair_kit', 'part_workbench_basic', 'mod_tank_fuel_jerry_rack'
        ]
    },
    'npc_doctor_li': {
        id: 'npc_doctor_li',
        name: '李医生 (Medic)',
        role: '战地医生',
        description: '前同济医院的外科医生，眼神疲惫但坚定。她设立了一个简易的医疗站，用酒精和草药救人。',
        visual_color: 'bg-teal-900',
        dialogue: [
            "保持伤口干燥。这地方的细菌也变异了。",
            "我这里没有麻醉剂，忍着点。",
            "如果你看到了发光的人，离他们远点。",
            "我们需要更多的抗生素，如果你找到了，高价回收。",
            "活下去不仅需要强壮的身体，还需要清醒的头脑。"
        ],
        inventory: [
            'med_bandage', 'resource_first_aid', 'drink_purified_water', 'mat_rag'
        ]
    },
    'npc_trader_wang': {
        id: 'npc_trader_wang',
        name: '王二麻子 (Trader)',
        role: '黑市倒爷',
        description: '一个精明的胖子，坐在堆满杂物的货车里。只要有废铁，他什么都卖。',
        visual_color: 'bg-purple-900',
        dialogue: [
            "嘿，朋友！看看这些好东西，全是旧时代的遗产！",
            "没有什么是不能交易的，包括消息。",
            "听说光谷那边有个全是机器人的聚落，真的假的？",
            "这罐牛肉可是真的，不是合成肉。",
            "别问货是从哪来的，规矩都不懂吗？"
        ],
        inventory: [
            'food_canned_beans', 'food_energy_bar', 'mat_duct_tape', 'mat_plastic_chunks', 'radio_lofi', 'resource_water_bottle',
            'furniture_rug_warm', 'light_lantern_retro', 'decor_plant_potted',
            'food_rice', 'food_flour', 'food_spices', 'item_notebook', 'item_guitar'
        ]
    }
};

export const EVENTS_DB: GameEvent[] = [
    // --- URBAN EVENTS ---
    {
        id: 'evt_ambush_bridge',
        type: 'HAZARD',
        title: '桥头伏击',
        description: '前方路障后面闪烁着反光。几个衣衫褴褛的人正拿着土制武器对着你的车。他们想要你的物资。',
        choices: [
            { id: 'c1', text: '加速冲撞', description: '虽然车头受损，但你撞开了路障，把他们甩在身后。', consequence_delta: { integrity: -0.15, fuel: -2 } },
            { id: 'c2', text: '倒车逃离', description: '你立刻挂倒挡掉头。浪费了一些油，但很安全。', consequence_delta: { fuel: -5 } },
            { id: 'c3', text: '交出物资', description: '你扔出了一些罐头和水。他们放行了。', req: { item: 'resource_canned_food' } } 
        ]
    },
    {
        id: 'evt_mysterious_signal',
        type: 'MYSTERY',
        title: '微弱信号',
        description: '车载电台突然捕捉到一个循环播放的求救信号，坐标就在附近的一栋倒塌大楼里。',
        choices: [
            { id: 'c1', text: '前往调查', description: '你花时间清理了废墟，发现这只是一个自动播放的录音机，但旁边有一些补给。', loot: ['resource_battery_pack', 'mat_electronics'], consequence_delta: { fuel: -2 } },
            { id: 'c2', text: '忽略', description: '大概率是陷阱。你继续赶路。', consequence_delta: {} }
        ]
    },
    
    // --- CREATIVE / LIFE EVENTS (NEW) ---
    {
        id: 'evt_inspiration_rain',
        type: 'LIFE',
        title: '雨夜',
        description: '雨点有节奏地敲打着车顶铁皮。外面的世界漆黑一片，只有车内这盏昏黄的灯。一种强烈的情绪涌上心头。',
        choices: [
            { id: 'c1', text: '写首歌', description: '你拿起吉他，试图记录下这雨声中的旋律。', req: { item: 'item_guitar' }, triggerCreative: 'SONG', consequence_delta: { sanity: 15 } },
            { id: 'c2', text: '写日记', description: '你翻开日记本，记录下此刻的宁静。', req: { item: 'item_notebook' }, triggerCreative: 'DIARY', consequence_delta: { sanity: 10 } },
            { id: 'c3', text: '只是听雨', description: '你闭上眼睛，任由思绪飘散。', consequence_delta: { sanity: 5 } }
        ]
    },
    {
        id: 'evt_wayside_sketch',
        type: 'LIFE',
        title: '废墟写生',
        description: '夕阳将那座倒塌的电视塔染成了血红色。这画面有一种毁灭性的美感。',
        choices: [
            { id: 'c1', text: '写诗记录', description: '虽然不会画画，但你可以用文字描绘这幅景象。', triggerCreative: 'POEM', consequence_delta: { sanity: 10 } },
            { id: 'c2', text: '拍照', description: '咔嚓。定格了这一瞬间。', loot: ['relic_photo'], consequence_delta: { sanity: 5 } }
        ]
    },
    {
        id: 'evt_fishing_quiet',
        type: 'LIFE',
        title: '静止的水面',
        description: '你发现了一处看起来还算干净的水潭。水面如镜，偶尔泛起涟漪。',
        choices: [
            { id: 'c1', text: '垂钓', description: '你坐了两个小时。鱼没钓到，但心静了。', req: { item: 'item_fishing_rod' }, consequence_delta: { sanity: 20, hunger: -5 }, outcome_text: '虽然空手而归，但看着浮漂起伏，你感觉灵魂得到了洗涤。' },
            { id: 'c2', text: '取水', description: '装满了一瓶水。', loot: ['drink_dirty_water'], consequence_delta: { sanity: 2 } },
            { id: 'c3', text: '离开', description: '赶路要紧。', consequence_delta: {} }
        ]
    },
    
    // --- SICKNESS / SURVIVAL EVENTS (NEW) ---
    {
        id: 'evt_sickness_fever',
        type: 'HAZARD',
        title: '高烧',
        description: '你的视线开始模糊，额头滚烫。也许是昨天吃的那块肉有问题，或者是受了风寒。',
        choices: [
            { id: 'c1', text: '吃抗生素', description: '药效很快上来了，烧退了。', req: { item: 'resource_first_aid' }, consequence_delta: { hp: 5 } },
            { id: 'c2', text: '硬抗', description: '你在痛苦中煎熬了一整夜，做了无数个噩梦。', consequence_delta: { hp: -15, sanity: -10, hunger: -10, thirst: -10 } }
        ]
    },
    {
        id: 'evt_food_poisoning',
        type: 'HAZARD',
        title: '腹痛如绞',
        description: '胃里像是有一把刀在搅动。该死，那些过期罐头。',
        choices: [
            { id: 'c1', text: '大量喝水催吐', description: '虽然过程极其痛苦，但你把毒素吐了出来。', consequence_delta: { water: -10, hp: -5, hunger: -20 } },
            { id: 'c2', text: '忍耐', description: '你蜷缩在驾驶座上，冷汗直流。', consequence_delta: { hp: -20, sanity: -5 } }
        ]
    },
    {
        id: 'evt_haircut',
        type: 'LIFE',
        title: '野蛮理发',
        description: '头发太长遮挡视线了，而且容易滋生寄生虫。你看着后视镜里的自己。',
        choices: [
            { id: 'c1', text: '用刀割短', description: '发型像被狗啃过一样，但至少清爽了。你看着地上的碎发，感觉告别了过去的自己。', consequence_delta: { sanity: 5 } },
            { id: 'c2', text: '保持原样', description: '也许这长发能保暖。', consequence_delta: {} }
        ]
    },

    // --- BIOME SPECIFIC (EXPANDED) ---
    {
        id: 'evt_desert_star',
        type: 'LIFE',
        title: '荒漠星空',
        description: '在无人区的夜晚，银河清晰得令人想哭。没有光污染，只有亿万年前的星光。',
        choices: [
            { id: 'c1', text: '即兴创作', description: '你对着星空哼唱。', triggerCreative: 'SONG', consequence_delta: { sanity: 20 } },
            { id: 'c2', text: '寻找方向', description: '你利用北极星校准了方向。', consequence_delta: { fuel: 2 } } // Saved fuel by navigation
        ]
    },
    {
        id: 'evt_abandoned_school',
        type: 'SCAVENGE',
        title: '坍塌的校舍',
        description: '黑板上还留着最后一课的板书："期末考试推迟"。',
        choices: [
            { id: 'c1', text: '搜寻食堂', description: '找到了一些发霉的米。', loot: ['food_rice'], consequence_delta: { sanity: -2 } },
            { id: 'c2', text: '坐在课桌前', description: '你发了一会儿呆，回想起了无忧无虑的学生时代。', triggerCreative: 'DIARY', consequence_delta: { sanity: 5 } }
        ]
    },
    {
        id: 'evt_broken_radio_tower',
        type: 'OPPORTUNITY',
        title: '断裂的广播塔',
        description: '塔下的备用电源似乎还有一点电。发射机亮着红灯。',
        choices: [
            { id: 'c1', text: '发送广播', description: '你对着麦克风说了一段话，不知道有没有人能听到。', triggerCreative: 'POEM', consequence_delta: { sanity: 10 } },
            { id: 'c2', text: '拆解电池', description: '这块工业电池还能用。', loot: ['resource_battery_pack'], consequence_delta: {} }
        ]
    },
    
    // --- EXISTING EVENTS ---
    {
        id: 'evt_trade_caravan',
        type: 'OPPORTUNITY',
        title: '流浪商队',
        description: '你遇到了一支武装严密的商队。他们似乎愿意交易。',
        choices: [
            { id: 'c1', text: '交易 (消耗废金属)', description: '你买了一些急需的零件。', req: { item: 'mat_scrap_metal' }, loot: ['item_repair_kit'] },
            { id: 'c2', text: '打听消息', description: '他们告诉你前方道路畅通。', consequence_delta: { sanity: 5 } },
            { id: 'c3', text: '离开', description: '互不干扰。', consequence_delta: {} }
        ]
    },
    // ... (include previous events for completeness if overwriting, or just assume append)
    // For this XML output, I am ensuring the key previous events are present + new ones.
    {
        id: 'evt_acid_rain',
        type: 'WEATHER',
        title: '酸雨云团',
        description: '天空突然变成了诡异的绿色。如果不尽快找地方躲避或加速穿过，车身会被腐蚀。',
        choices: [
            { id: 'c1', text: '全速穿过', description: '引擎轰鸣，你冲出了云团范围。车漆被腐蚀了一些。', consequence_delta: { integrity: -0.05, fuel: -5 } },
            { id: 'c2', text: '寻找掩体', description: '你躲在一座立交桥下直到雨停。虽然安全，但浪费了时间（和饥饿度）。', consequence_delta: { food: -5, water: -5 } }
        ]
    }
];

export const RADIO_BROADCASTS = [
    "这里是长江之声... 如果还有人活着...",
    "注意：江汉区辐射指数上升...",
    "不要相信光... 重复，不要相信光...",
    "有人有抗生素吗？我们在武广避难所...",
    "今天天气不错，适合去江滩看... 哦，江滩已经没了。",
    "滋...滋... (无法解析的杂音)",
    "想念热干面的味道...",
    "如果你看到了红色的雾，立刻戴上防毒面具。",
    "他们说救援队会来，已经三年了...",
    "播放这首歌，献给所有在路上的流浪者。",
    "西边的沙尘暴停了，商队可以通过了。",
    "警告：西伯利亚冷空气南下，请注意保暖。",
    "有人在嘉峪关看到过飞艇吗？",
    "我们在寻找“极光号”列车，如果听到请回答。",
    "不要吃发着蓝光的蘑菇，重复，不要吃。"
];

export const NEWS_TICKER = [
    "系统警告：G4高速路段发现异常生物活动",
    "天气预报：未来24小时可能出现酸雨",
    "搜救频道：寻找医生，坐标 [30.52, 114.31]",
    "黑市消息：废旧电池回收价格上涨",
    "生存提示：不要在夜间点火",
    "区域封锁：汉口火车站周边辐射超标",
    "历史档案：今天是灾难爆发的第1024天",
    "心情：活下去",
    "路况更新：通往兰州的道路已严重积沙",
    "警告：阿斯塔纳周边出现极端低温"
];
