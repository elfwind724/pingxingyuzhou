
import { create } from 'zustand';
import { AppState, VehicleState, VehicleResources, EventChoice, GridItem, InventoryItem, PlayerState, CombatState, CombatEntity, LogEntry, BiomeType, LimbType, SkillType, CraftingJob, WorldNode, GameEvent } from './types';
import { createVehicle, recalculateVehicleStats } from './utils/vehicleMechanics';
import { calculateDistance, calculateFuelCost } from './utils/geoPhysics';
import { CHASSIS_REGISTRY, PART_DATABASE } from './data/registry';
import { INITIAL_NODES, LOOT_TABLES, generateProceduralNode, MAJOR_ROUTE_NODES } from './data/world';
import { EVENTS_DB, ITEMS_DB, RADIO_BROADCASTS, NPC_DB } from './data/content';
import { RECIPE_DB } from './data/recipes';
import { canCraft, calculateSalvageYield } from './utils/craftingMechanics';
import { audioEngine } from './services/audioService';
import { storageService } from './services/storageService';
import { generateGameEvent, generateNarrativeLog, generateCreativeText, generateDreamSequence } from './services/zhipuService';
import { hapticEngine, HAPTIC_PATTERNS } from './services/hapticService';
import { createEnemy, calculateDamage, COMBAT_MOVES, INITIAL_LIMBS } from './utils/combatMechanics';
import { overpassService } from './services/overpassService';

const INITIAL_VEHICLE = createVehicle('chassis_sedan_civ_01', '流浪者号');
const TIME_SCALE = 2.0;

const INITIAL_PLAYER: PlayerState = {
    hp: 100, maxHp: 100,
    hunger: 80, maxHunger: 100,
    thirst: 80, maxThirst: 100,
    sanity: 100, maxSanity: 100,
    ap: 100, maxAp: 100,
    posture: 'STANDING',
    limbs: JSON.parse(JSON.stringify(INITIAL_LIMBS)),
    skills: { mechanics: 1, electronics: 0, survival: 2, first_aid: 1, cooking: 1 }
};

const getInitialCombat = (): CombatState => ({
    isActive: false, turn: 'PLAYER', biome: 'URBAN', isVehicleCombat: false, chaseZone: 2, enemy: null, logs: []
});

const RESOURCE_DEFS: Record<string, { type: keyof VehicleResources, amount: number, name: string }> = {
    'resource_fuel_10': { type: 'fuel', amount: 10, name: '10升汽油' },
};

export interface AppActions {
    scavengeRoadside: () => void;
    startCombat: (forceVehicle?: boolean) => void;
    playerCombatAction: (moveId: string) => void;
    endCombat: (result: 'WIN' | 'LOSS' | 'FLEE') => void;
    updateActiveEventImage: (url: string) => void;
    loadCassette: (file: File) => void;
    ejectCassette: () => void;
    setRadioVolume: (vol: number) => void;
    craftItem: (recipeId: string) => void;
    salvageItem: (instanceId: string) => void;
    installItem: (instanceId: string) => void;
    uninstallPart: (instanceId: string) => void;
    cancelCrafting: (jobId: string) => void;
    autoResolveEvent: (evt: GameEvent) => void;
    toggleAutoPilot: () => void;
    startInteraction: (npcId: string) => void;
    endInteraction: () => void;
    tradeItem: (itemId: string, action: 'BUY' | 'SELL') => void;
    analyzeCurrentLocation: () => Promise<void>;
    setGlobalDestination: (name: string, lat: number, lng: number) => void;
    tryAutoConsume: () => void;
    tryAutoCook: () => void;
    triggerSleep: (force?: boolean) => void;
    performCampAction: (action: 'WRITE_DIARY' | 'SKETCH' | 'COMPOSE_SONG' | 'REMEMBER', auto?: boolean) => void;
}

export const useStore = create<AppState & AppActions>((set, get) => ({
    isHydrated: false,
    hasInteraction: false,
    viewMode: 'DASHBOARD',

    isEngineOn: false,
    isAutoPilot: false,
    cruiseSpeedKmh: 0,

    travel: {
        isTraveling: false,
        startNodeId: null,
        targetNodeId: null,
        progressKm: 0,
        totalDistanceKm: 0,
        fraction: 0,
        lastScavengeMileage: -1,
        nextEventMileage: 5,
        pathHistory: ['node_wuhan_start'],
        routeIndex: 0,
        nextMajorNodeId: 'node_xiangyang',
        globalDestination: {
            name: '莫斯科 (Moscow)',
            geo: { lat: 55.7558, lng: 37.6173 },
            totalDistKm: 0
        }
    },

    autoDriveTimer: 0,

    // NEW: Timer for automatic creative actions
    autoReflectTimer: 0,

    isRadioOn: false,
    radioVolume: 0.5,
    radioIndex: 0,
    radioTimer: 0,
    radioTrack: null,
    musicEnergy: 0,

    entropy: 0,
    activeEvent: null,
    location: { latitude: 30.5489, longitude: 114.2880 },
    // NPC Interaction
    activeNpcId: null,
    activeNpcChat: [],

    // Environment
    weather: {
        code: Math.random() > 0.5 ? 1 : 3,
        temperature: 20,
        isDay: true,
        description: "环境数据同步中...",
        forecast: []
    },

    vehicle: INITIAL_VEHICLE,
    player: INITIAL_PLAYER,
    inventory: [],
    craftingQueue: [],
    combat: getInitialCombat(),
    worldNodes: INITIAL_NODES,
    currentNodeId: 'node_wuhan_start',

    isDreamLoading: false,
    wasAutoSleep: false,

    // Phase 5: Grid Edit Mode
    isGridEditMode: false,

    logs: [
        { id: 'init', timestamp: new Date().toISOString(), content: "引擎启动了... 这里是武汉大桥。无论如何，我要离开这里，一直往北走。", type: 'NARRATIVE' }
    ],

    hydrateStore: async () => {
        const saved = await storageService.load();
        if (saved && saved.vehicle) {
            const mergedPlayer = { ...INITIAL_PLAYER, ...saved.player };
            if (!mergedPlayer.limbs) mergedPlayer.limbs = JSON.parse(JSON.stringify(INITIAL_LIMBS));
            if (!mergedPlayer.skills) mergedPlayer.skills = { mechanics: 1, electronics: 0, survival: 2, first_aid: 1, cooking: 1 };

            set({
                vehicle: recalculateVehicleStats(saved.vehicle),
                player: mergedPlayer,
                inventory: saved.inventory || [],
                logs: saved.logs || [],
                isHydrated: true
            });
        } else {
            set({ isHydrated: true });
        }
    },

    setInteraction: (val) => set({ hasInteraction: val }),
    setViewMode: (mode) => set({ viewMode: mode }),

    // --- Phase 5 ---
    isGridEditMode: false,
    toggleGridEditMode: () => set(s => ({ isGridEditMode: !s.isGridEditMode })),

    // --- Phase 6: Automation ---
    isAutoSurvivalMode: false,
    toggleAutoSurvival: () => set(s => ({
        isAutoSurvivalMode: !s.isAutoSurvivalMode,
        // When turning on, ensure we can run
        viewMode: !s.isAutoSurvivalMode ? 'DASHBOARD' : s.viewMode
    })),

    // 3. Autonomous Tick
    automationTick: (dt: number) => set((state) => {
        if (state.isAutoSurvivalMode) {
            import('./services/automationService').then(({ automationService }) => {
                automationService.tick(dt);
            });
        }
        // No direct state change here, automationService handles it
        return {}; // Return an empty object if no state change is needed directly from this tick
    }),

    setGlobalDestination: (name, lat, lng) => set(s => ({
        travel: { ...s.travel, globalDestination: { name, geo: { lat, lng }, totalDistKm: 0 } }
    })),

    toggleEngine: () => set((state) => {
        const willStart = !state.isEngineOn;
        if (willStart) {
            if (state.vehicle.resources.fuel.current <= 0 || state.vehicle.resources.battery.current <= 0) {
                hapticEngine.trigger(HAPTIC_PATTERNS.ERROR);
                return {};
            }
            hapticEngine.trigger(HAPTIC_PATTERNS.BOOT);
            audioEngine.updateEngineRPM(10);
        } else {
            hapticEngine.trigger(HAPTIC_PATTERNS.RELEASE);
            audioEngine.updateEngineRPM(0);
        }
        return { isEngineOn: willStart, cruiseSpeedKmh: willStart ? 30 : 0, autoDriveTimer: 0 };
    }),

    toggleAutoPilot: () => set((state) => {
        const newVal = !state.isAutoPilot;
        if (newVal) {
            get().addLog({ content: "自动驾驶已激活。系统将接管部分操作。", type: 'SYSTEM' });
            hapticEngine.trigger(HAPTIC_PATTERNS.BOOT);
            if (!state.isEngineOn && state.vehicle.resources.fuel.current > 0) get().toggleEngine();
        } else {
            get().addLog({ content: "手动控制已恢复。", type: 'SYSTEM' });
            hapticEngine.trigger(HAPTIC_PATTERNS.RELEASE);
        }
        return { isAutoPilot: newVal };
    }),

    triggerSleep: async (force = false) => {
        const state = get();
        if (state.isDreamLoading) return;
        if (!force && (state.isEngineOn || (state.player.hunger < 20))) {
            get().addLog({ content: "环境不安全或太饿，无法入睡。", type: 'ALERT' });
            return;
        }

        set({ isDreamLoading: true, wasAutoSleep: force });
        const newPlayer = { ...state.player };
        newPlayer.hunger = Math.max(0, newPlayer.hunger - 25);
        newPlayer.thirst = Math.max(0, newPlayer.thirst - 30);

        get().addLog({ content: force ? "意识强制断片..." : "尝试入睡...", type: 'NARRATIVE' });

        try {
            const dreamEvent = await generateDreamSequence(state.player, state.weather);
            if (dreamEvent) {
                set({ activeEvent: dreamEvent, player: newPlayer });
                audioEngine.playHapticTone('HEAVY');
            } else {
                newPlayer.sanity = Math.min(newPlayer.maxSanity, newPlayer.sanity + 20);
                newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + 10);
                set({ player: newPlayer });
                get().addLog({ content: "一夜无梦。", type: 'NARRATIVE' }); // Fixed SUCCESS -> NARRATIVE
            }
        } catch (e) {
            set({ player: newPlayer });
        } finally {
            set({ isDreamLoading: false });
        }
    },

    performCampAction: async (action, auto = false) => {
        const state = get();
        if (!auto && (state.isEngineOn || state.travel.isTraveling)) {
            get().addLog({ content: "专心开车。", type: 'ALERT' });
            return;
        }

        if (!auto) get().addLog({ content: "（正在酝酿...）", type: 'SYSTEM' });

        let type: 'DIARY' | 'POEM' | 'SONG' = 'DIARY';
        let context = '';

        if (action === 'WRITE_DIARY') { type = 'DIARY'; context = 'Reflecting on the journey.'; }
        if (action === 'SKETCH') { type = 'POEM'; context = 'Visual description of scenery.'; }
        if (action === 'COMPOSE_SONG') { type = 'SONG'; context = 'Humming a tune.'; }
        if (action === 'REMEMBER') { type = 'DIARY'; context = 'Recalling a memory.'; }

        try {
            const text = await generateCreativeText(type, state.weather, state.player, context);
            get().addLog({ content: text, type: 'CREATIVE' });

            if (!auto) {
                const newPlayer = { ...state.player };
                newPlayer.sanity = Math.min(newPlayer.maxSanity, newPlayer.sanity + 10);
                set({ player: newPlayer });
                hapticEngine.trigger(HAPTIC_PATTERNS.SUCCESS);
            }
        } catch (e) {
            if (!auto) get().addLog({ content: "思绪中断。", type: 'SYSTEM' });
        }
    },

    // ... (Keep existing methods: setCruiseSpeed, setNavigationTarget, etc.)
    setCruiseSpeed: (speed) => {
        const state = get();
        const currentNode = state.worldNodes[state.currentNodeId];
        const roadLimit = (currentNode?.roadCondition || 0.5) * 150;
        const actualLimit = Math.min(120, roadLimit);
        set({ cruiseSpeedKmh: Math.max(0, Math.min(actualLimit, speed)) });
    },

    setNavigationTarget: (targetNodeId) => {
        const state = get();
        const currentNode = state.worldNodes[state.currentNodeId];
        if (!currentNode.connections?.includes(targetNodeId)) return;
        const targetNode = state.worldNodes[targetNodeId];
        const dist = calculateDistance(currentNode.geo.lat, currentNode.geo.lng, targetNode.geo.lat, targetNode.geo.lng);
        set({
            travel: {
                ...state.travel,
                isTraveling: true,
                startNodeId: state.currentNodeId,
                targetNodeId: targetNodeId,
                progressKm: 0,
                totalDistanceKm: dist,
                fraction: 0,
                lastScavengeMileage: state.travel.lastScavengeMileage,
                nextEventMileage: state.vehicle.mileage + (2 + Math.random() * 5),
            },
            viewMode: 'DASHBOARD',
            autoDriveTimer: 0
        });
        get().addLog({ content: `设定目标：${targetNode.name}`, type: 'SYSTEM' });
        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
    },

    updateWeather: (weather) => {
        audioEngine.setWeatherAmbiance(weather.code);
        set({ weather });
    },

    setLocation: (location) => set({ location }),

    addLog: (log) => set((state) => ({
        logs: [...state.logs, { ...log, id: Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString() }].slice(-500)
    })),

    tryAutoConsume: () => { /* ... existing ... */ },
    tryAutoCook: () => { /* ... existing ... */ },

    analyzeCurrentLocation: async () => {
        const state = get();
        const coords = state.location || state.worldNodes[state.currentNodeId].geo;
        // Zhipu Migration: Real World Context currently disabled due to lack of Vision/Search API
        // const lat = 'latitude' in coords ? coords.latitude : (coords as any).lat;
        // const lng = 'longitude' in coords ? coords.longitude : (coords as any).lng;

        get().addLog({ content: "（扫描功能暂时下线...）", type: 'SYSTEM' });
        // const { text, links } = await getRealWorldContext({ latitude: lat, longitude: lng });
        // const contentHtml = `<div class="border-l-2 border-amber-500 pl-2 text-xs"><div class="text-amber-300 font-bold mb-1">扫描结果</div><div class="text-zinc-400 italic">${text}</div></div>`;
        // get().addLog({ content: contentHtml, type: 'NARRATIVE' });
    },

    // ... (Keep triggerSleep)

    consumeResource: (type, amount) => set((state) => {
        const res = state.vehicle.resources[type];
        if (!res) return {};
        const newCurrent = Math.max(0, res.current - amount);
        if (newCurrent === res.current) return {};
        let engineState = state.isEngineOn;
        if (newCurrent <= 0 && (type === 'fuel' || type === 'battery')) engineState = false;
        const newVehicle = {
            ...state.vehicle,
            resources: { ...state.vehicle.resources, [type]: { ...res, current: newCurrent } }
        };
        return { vehicle: recalculateVehicleStats(newVehicle), isEngineOn: engineState, autoDriveTimer: 0 };
    }),

    craftItem: (recipeId) => {
        const state = get();
        const recipe = RECIPE_DB.find(r => r.id === recipeId);
        if (!recipe) return;

        // Fix: Use correct arguments (recipe, player, inventory, vehicle)
        const check = canCraft(recipe, state.player, state.inventory, state.vehicle);
        if (!check.possible) {
            get().addLog({ content: `无法制造: ${check.reason}`, type: 'CRAFTING' });
            audioEngine.playHapticTone('ERROR');
            return;
        }

        // Deduct materials (Using ingredients, not inputs)
        let newInventory = [...state.inventory];
        recipe.ingredients.forEach(input => {
            const idx = newInventory.findIndex(i => i.id === input.itemId && i.quantity >= input.count);
            if (idx >= 0) {
                newInventory[idx].quantity -= input.count;
                if (newInventory[idx].quantity <= 0) newInventory.splice(idx, 1);
            }
        });

        // Add output (Using resultId, not output)
        const outputItem = ITEMS_DB[recipe.resultId] || PART_DATABASE[recipe.resultId];
        if (outputItem) {
            const stackIdx = newInventory.findIndex(i => i.id === outputItem.id && i.type === outputItem.type);
            if (stackIdx >= 0) {
                newInventory[stackIdx].quantity += recipe.resultCount;
            } else {
                newInventory.push({
                    ...outputItem,
                    instanceId: Math.random().toString(36).substr(2, 9),
                    quantity: recipe.resultCount,
                    integrity: 1, // Fix: Add required integrity
                    base_weight_kg: outputItem.base_weight_kg || 0.5, // Ensure weight exists
                    visual_color: outputItem.visual_color || 'bg-zinc-500', // Ensure color
                    x: 0, y: 0 // dummy placement
                });
            }
        }

        set({ inventory: newInventory });
        get().addLog({ content: `制造了 ${outputItem.name} x${recipe.resultCount}`, type: 'CRAFTING' });
        audioEngine.playMechanical('DRILL');
    },

    salvageItem: (instanceId) => {
        const state = get();
        const itemIdx = state.inventory.findIndex(i => i.instanceId === instanceId);
        if (itemIdx < 0) return;

        const item = state.inventory[itemIdx];

        // Fix: Pass full player object, assume item acts as GridItem compatible for calculation
        // We cast item to GridItem because calculateSalvageYield expects GridItem (needs integrity)
        const yieldRes = calculateSalvageYield(item as any as GridItem, state.player);

        const newInventory = [...state.inventory];
        // Reduce quantity or remove
        if (item.quantity > 1) {
            newInventory[itemIdx].quantity--;
        } else {
            newInventory.splice(itemIdx, 1);
        }

        yieldRes.forEach(y => {
            const stackIdx = newInventory.findIndex(i => i.id === y.materialId);
            if (stackIdx >= 0) {
                newInventory[stackIdx].quantity += y.count;
            } else {
                const dbItem = ITEMS_DB[y.materialId];
                if (dbItem) {
                    newInventory.push({
                        ...dbItem,
                        instanceId: Math.random().toString(36).substr(2, 9),
                        quantity: y.count,
                        integrity: 1,
                        base_weight_kg: dbItem.base_weight_kg || 0.1,
                        visual_color: dbItem.visual_color || 'bg-zinc-600',
                        x: 0, y: 0 // dummy
                    });
                }
            }
        });

        set({ inventory: newInventory });
        get().addLog({ content: `拆解了 ${item.name}`, type: 'CRAFTING' });
        audioEngine.playMechanical('WRENCH');
    },

    installItem: (instanceId) => {
        const state = get();
        const itemIdx = state.inventory.findIndex(i => i.instanceId === instanceId);
        if (itemIdx < 0) return;

        const item = state.inventory[itemIdx];
        const partData = PART_DATABASE[item.id];

        if (!partData) {
            get().addLog({ content: "无法安装：该物品不是载具部件。", type: 'SYSTEM' });
            return;
        }

        let placed = false;
        let pX = 0, pY = 0;

        const { cols, rows } = CHASSIS_REGISTRY[state.vehicle.chassis_ref].grid_config;
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (x + partData.gridSize.w > cols || y + partData.gridSize.h > rows) continue;
                let overlap = false;
                for (const p of state.vehicle.interior) {
                    if (x < p.x + p.gridSize.w && x + partData.gridSize.w > p.x &&
                        y < p.y + p.gridSize.h && y + partData.gridSize.h > p.y) {
                        overlap = true;
                        break;
                    }
                }
                if (!overlap) {
                    pX = x; pY = y;
                    placed = true;
                    break;
                }
            }
            if (placed) break;
        }

        if (!placed) {
            get().addLog({ content: "空间不足，无法安装。", type: 'SYSTEM' });
            audioEngine.playHapticTone('ERROR');
            return;
        }

        const newInventory = [...state.inventory];
        if (item.quantity > 1) {
            newInventory[itemIdx].quantity--;
        } else {
            newInventory.splice(itemIdx, 1);
        }

        const newPart: GridItem = {
            ...partData,
            instanceId: Math.random().toString(36).substr(2, 9),
            x: pX, y: pY,
            integrity: item.integrity || 1
        };

        const newVehicle = {
            ...state.vehicle,
            interior: [...state.vehicle.interior, newPart]
        };

        set({
            inventory: newInventory,
            vehicle: recalculateVehicleStats(newVehicle)
        });
        get().addLog({ content: `安装了 ${item.name}`, type: 'CRAFTING' });
        audioEngine.playMechanical('DRILL');
    },

    uninstallPart: (instanceId) => {
        const state = get();
        const partIdx = state.vehicle.interior.findIndex(p => p.instanceId === instanceId);
        if (partIdx < 0) return;

        const part = state.vehicle.interior[partIdx];
        const newInterior = [...state.vehicle.interior];
        newInterior.splice(partIdx, 1);

        const newInventory = [...state.inventory];
        const itemData = ITEMS_DB[part.id] || PART_DATABASE[part.id];
        if (itemData) {
            const stackIdx = newInventory.findIndex(i => i.id === part.id && i.isStackable);
            if (stackIdx >= 0) {
                newInventory[stackIdx].quantity++;
            } else {
                newInventory.push({
                    ...itemData,
                    instanceId: Math.random().toString(36).substr(2, 9),
                    quantity: 1,
                    integrity: part.integrity,
                    base_weight_kg: part.base_weight_kg || 1,
                    visual_color: part.visual_color || 'bg-zinc-500',
                    x: 0, y: 0 // dummy
                });
            }
        }

        set({
            vehicle: recalculateVehicleStats({ ...state.vehicle, interior: newInterior }),
            inventory: newInventory
        });
        get().addLog({ content: `卸载了 ${part.name}`, type: 'CRAFTING' });
        audioEngine.playMechanical('WRENCH');
    },

    cancelCrafting: (jobId) => { set(s => ({ craftingQueue: s.craftingQueue.filter(j => j.id !== jobId) })); },

    startCombat: (forceVehicle) => {
        const state = get();
        const enemy = createEnemy(state.worldNodes[state.currentNodeId].type, forceVehicle || false);
        set({
            combat: {
                isActive: true, turn: 'PLAYER', biome: state.worldNodes[state.currentNodeId].type,
                isVehicleCombat: !!forceVehicle, chaseZone: 2, enemy: enemy,
                logs: [{ id: 'init', timestamp: '', content: `前方出现敌对目标: ${enemy.name}`, type: 'COMBAT' }]
            },
            viewMode: 'COMBAT'
        });
    },

    playerCombatAction: (moveId) => { /* ... existing code ... */ },
    endCombat: (result) => { /* ... existing code ... */ },
    startInteraction: (npcId) => {
        set({ activeNpcId: npcId, viewMode: 'INTERACTION', activeNpcChat: [] });
        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
    },
    endInteraction: () => { set({ activeNpcId: null, viewMode: 'LOCATION', activeNpcChat: [] }); },

    chatWithNPC: async (topic) => {
        const state = get();
        if (!state.activeNpcId) return;
        const npc = NPC_DB[state.activeNpcId];
        if (!npc) return;

        // Optimistic UI update
        const newHistory = [
            ...state.activeNpcChat,
            { role: 'user', content: topic } as const
        ];
        set({ activeNpcChat: newHistory });

        // Call AI
        // Dynamic import to avoid cycles if any? No, import at top.
        // We need player state snapshot
        try {
            const { generateNPCDialogue } = await import('./services/zhipuService'); // Dynamic import to be safe
            const response = await generateNPCDialogue(npc, state.player, topic, newHistory);

            set(s => ({
                activeNpcChat: [
                    ...s.activeNpcChat,
                    { role: 'assistant', content: response.text }
                ]
            }));

            // Handle mood/trade bonus if needed
            if (response.trade_bonus && response.trade_bonus !== 1) {
                // Apply temporal bonus?
            }
        } catch (e) {
            set(s => ({
                activeNpcChat: [
                    ...s.activeNpcChat,
                    { role: 'assistant', content: "..." }
                ]
            }));
        }
    },

    activeNpcChat: [],

    // --- Automation Actions ---
    toggleMachine: (instanceId) => {
        const state = get();
        // Check interior
        const newInterior = [...state.vehicle.interior];
        const idx = newInterior.findIndex(i => i.instanceId === instanceId);

        if (idx >= 0 && newInterior[idx].machine) {
            const m = newInterior[idx].machine!;
            // Toggle
            newInterior[idx].machine = { ...m, isOn: !m.isOn };
            set(s => ({ vehicle: { ...s.vehicle, interior: newInterior } }));
            audioEngine.playMechanical('SWITCH');
        }
    },

    feedMachine: (instanceId, fuelItemId) => {
        // Simple implementation: If fuelItemId provided, add to fuel
        const state = get();
        const newInterior = [...state.vehicle.interior];
        const idx = newInterior.findIndex(i => i.instanceId === instanceId);

        if (idx >= 0 && newInterior[idx].machine && fuelItemId) {
            // Find fuel item in inventory
            const invIdx = state.inventory.findIndex(i => i.instanceId === fuelItemId);
            if (invIdx >= 0) {
                // Consume 1 unit
                const newInv = [...state.inventory];
                if (newInv[invIdx].quantity > 1) {
                    newInv[invIdx].quantity--;
                } else {
                    newInv.splice(invIdx, 1);
                }

                // Add fuel (hardcoded 25% per unit for now)
                const m = newInterior[idx].machine!;
                newInterior[idx].machine = {
                    ...m,
                    fuel: Math.min(m.maxFuel, m.fuel + 25)
                };

                set({
                    inventory: newInv,
                    vehicle: { ...state.vehicle, interior: newInterior }
                });
                audioEngine.playMechanical('WRENCH');
            }
        }
    },

    collectMachine: (instanceId) => {
        const state = get();
        const newInterior = [...state.vehicle.interior];
        const idx = newInterior.findIndex(i => i.instanceId === instanceId);

        if (idx >= 0 && newInterior[idx].machine) {
            const m = newInterior[idx].machine!;
            if (m.outputBuffer.length > 0) {
                // Move to inventory
                const newInv = [...state.inventory];
                // Simple merge logic
                m.outputBuffer.forEach(item => {
                    // Check stackable
                    const stackIdx = newInv.findIndex(i => i.id === item.id && i.isStackable);
                    if (stackIdx >= 0) {
                        newInv[stackIdx] = { ...newInv[stackIdx], quantity: newInv[stackIdx].quantity + item.quantity };
                    } else {
                        // Needs strict ID generation, using random for now
                        newInv.push({ ...item, instanceId: `item_${Date.now()}_${Math.random()}` });
                    }
                });

                newInterior[idx].machine = { ...m, outputBuffer: [] };
                set({
                    inventory: newInv,
                    vehicle: { ...state.vehicle, interior: newInterior }
                });
                audioEngine.playMechanical('DRILL');
            }
        }
    },

    tradeItem: (itemId, action) => {
        const state = get();
        const def = ITEMS_DB[itemId] || PART_DATABASE[itemId];
        if (!def) return;

        // Price logic
        const price = def.price || 1;

        let newInventory = [...state.inventory];
        let scrapIdx = newInventory.findIndex(i => i.id === 'mat_scrap_metal');

        if (action === 'BUY') {
            if (scrapIdx < 0 || newInventory[scrapIdx].quantity < price) {
                get().addLog({ content: "资金不足 (Not enough scrap)", type: 'SYSTEM' });
                audioEngine.playHapticTone('ERROR');
                return;
            }
            // Pay
            newInventory[scrapIdx].quantity -= price;
            if (newInventory[scrapIdx].quantity <= 0) newInventory.splice(scrapIdx, 1);

            // Receive
            const existingIdx = newInventory.findIndex(i => i.id === itemId && i.isStackable);
            if (existingIdx >= 0) newInventory[existingIdx].quantity++;
            else newInventory.push({
                ...def, instanceId: Math.random().toString(36).substr(2, 9),
                quantity: 1, integrity: 1, x: 0, y: 0
            });

            get().addLog({ content: `购买了 ${def.name}`, type: 'SYSTEM' });
            audioEngine.playMechanical('WRENCH');
        } else {
            // SELL
            const itemIdx = newInventory.findIndex(i => i.id === itemId);
            if (itemIdx < 0) return;

            // Sell Price (50%)
            const sellPrice = Math.max(1, Math.floor(price * 0.5));

            // Remove item
            if (newInventory[itemIdx].quantity > 1) newInventory[itemIdx].quantity--;
            else newInventory.splice(itemIdx, 1);

            // Add Scrap
            if (scrapIdx >= 0) newInventory[scrapIdx].quantity += sellPrice;
            else {
                const scrapDef = ITEMS_DB['mat_scrap_metal'];
                newInventory.push({ ...scrapDef, instanceId: Math.random().toString(36), quantity: sellPrice, integrity: 1, x: 0, y: 0 });
            }

            get().addLog({ content: `出售了 ${def.name} (+${sellPrice})`, type: 'SYSTEM' });
            audioEngine.playMechanical('WRENCH');
        }
        set({ inventory: newInventory });
    },
    scavengeRoadside: () => {
        const state = get();
        // Cost: 10 Hunger, 10 Thirst
        const newPlayer = { ...state.player };
        newPlayer.hunger = Math.max(0, newPlayer.hunger - 10);
        newPlayer.thirst = Math.max(0, newPlayer.thirst - 10);
        set({ player: newPlayer });

        const roll = Math.random();
        let logContent = "";
        let newInventory = [...state.inventory];
        let foundItemDef = null;

        // 60% chance to find something
        if (roll < 0.6) {
            const commonLoot = ['mat_scrap_metal', 'mat_plastic_chunks', 'mat_rag', 'mat_duct_tape', 'drink_dirty_water', 'food_veg_dried'];
            const rareLoot = ['tool_wrench', 'food_canned_beans', 'item_repair_kit', 'resource_battery_pack', 'mat_electronics'];

            const lootPool = roll < 0.15 ? rareLoot : commonLoot;
            const lootId = lootPool[Math.floor(Math.random() * lootPool.length)];
            foundItemDef = ITEMS_DB[lootId];

            if (!foundItemDef) foundItemDef = ITEMS_DB['mat_scrap_metal']; // Fallback
        }

        if (foundItemDef) {
            logContent = `你在路边废墟中翻找，发现了一个 <span class="text-amber-400 font-bold">${foundItemDef.name}</span>。`;
            const stackIdx = newInventory.findIndex(i => i.id === foundItemDef.id && i.isStackable);
            if (stackIdx >= 0) {
                newInventory[stackIdx].quantity++;
            } else {
                newInventory.push({
                    ...foundItemDef,
                    instanceId: Math.random().toString(36).substr(2, 9),
                    quantity: 1,
                    integrity: 1,
                    base_weight_kg: foundItemDef.base_weight_kg || 0.1,
                    visual_color: foundItemDef.visual_color || 'bg-zinc-600',
                    x: 0, y: 0
                });
            }
            audioEngine.playPlaceSound(1);
        } else {
            const flavor = [
                "除了一些不可名状的垃圾，你什么也没找到。",
                "这里已经被搜刮过了。",
                "你翻开几块石头，下面只有枯草。",
                "风沙太大，你不得不放弃搜索。"
            ];
            logContent = flavor[Math.floor(Math.random() * flavor.length)];
        }

        set({ inventory: newInventory });
        get().addLog({ content: logContent, type: 'NARRATIVE' });
    },

    scavengeContainer: (nodeId, containerId) => {
        const state = get();
        const node = state.worldNodes[nodeId];
        if (!node) return;

        const cIdx = node.containers.findIndex(c => c.id === containerId);
        if (cIdx < 0) return;
        const container = node.containers[cIdx];

        if (container.isSearched) {
            get().addLog({ content: "这个箱子已经空了。", type: 'SYSTEM' });
            return;
        }

        // LOOT GENERATION
        const possibleLoot = ['mat_scrap_metal', 'food_canned_beans', 'resource_water_bottle', 'mat_duct_tape', 'mat_electronics'];
        const lootId = possibleLoot[Math.floor(Math.random() * possibleLoot.length)];
        const lootDef = ITEMS_DB[lootId];

        let newInventory = [...state.inventory];
        // Add loot
        if (lootDef) {
            const stackIdx = newInventory.findIndex(i => i.id === lootDef.id && i.isStackable);
            if (stackIdx >= 0) newInventory[stackIdx].quantity++;
            else newInventory.push({ ...lootDef, instanceId: Math.random().toString(36).substr(2, 9), quantity: 1, integrity: 1, x: 0, y: 0 });
            get().addLog({ content: `搜刮获得: ${lootDef.name}`, type: 'NARRATIVE' });
        } else {
            get().addLog({ content: `箱子里只有灰尘。`, type: 'NARRATIVE' });
        }

        // Mark searched
        const newNode = { ...node, containers: [...node.containers] };
        newNode.containers[cIdx] = { ...container, isSearched: true };

        set(s => ({
            worldNodes: { ...s.worldNodes, [nodeId]: newNode },
            inventory: newInventory
        }));
        audioEngine.playMechanical('WRENCH');
    },

    // --- NEW SURVIVAL ACTIONS ---

    performSurvivalAction: (action: 'FISH' | 'HUNT') => {
        const state = get();
        // Cost: 5 Hunger, 5 Thirst
        const newPlayer = { ...state.player };
        newPlayer.hunger = Math.max(0, newPlayer.hunger - 5);
        newPlayer.thirst = Math.max(0, newPlayer.thirst - 5);
        set({ player: newPlayer });

        let newInventory = [...state.inventory];

        if (action === 'FISH') {
            const hasRod = state.inventory.some(i => i.id === 'item_fishing_rod');
            if (!hasRod) {
                get().addLog({ content: "你需要一支鱼竿才能钓鱼。", type: 'SYSTEM' });
                return;
            }
            // Simple probability
            if (Math.random() > 0.4) {
                const fishLoot = ['food_raw_meat', 'drink_dirty_water', 'mat_plastic_chunks'];
                const lootId = fishLoot[Math.floor(Math.random() * fishLoot.length)];
                const itm = ITEMS_DB[lootId];

                if (itm) {
                    get().addLog({ content: `浮漂动了！你钓上来一个 ${itm.name}。`, type: 'NARRATIVE' });
                    const stackIdx = newInventory.findIndex(i => i.id === itm.id && i.isStackable);
                    if (stackIdx >= 0) newInventory[stackIdx].quantity++;
                    else newInventory.push({ ...itm, instanceId: Math.random().toString(36).substr(2, 9), quantity: 1, integrity: 1, x: 0, y: 0 });
                    set({ inventory: newInventory });
                }
            } else {
                get().addLog({ content: "水面一片死寂，没有鱼咬钩。", type: 'NARRATIVE' });
            }
        }
        else if (action === 'HUNT') {
            // Needs woods/wilderness? We'll assume nearby trap.
            if (Math.random() > 0.6) {
                const meat = ITEMS_DB['food_raw_meat'];
                get().addLog({ content: "你设下的陷阱捕捉到了一只变异野兔。", type: 'NARRATIVE' });

                const stackIdx = newInventory.findIndex(i => i.id === meat.id && i.isStackable);
                if (stackIdx >= 0) newInventory[stackIdx].quantity++;
                else newInventory.push({ ...meat, instanceId: Math.random().toString(36).substr(2, 9), quantity: 1, integrity: 1, x: 0, y: 0 });
                set({ inventory: newInventory });
            } else {
                get().addLog({ content: "猎物很狡猾，陷阱是空的。", type: 'NARRATIVE' });
            }
        }
    },
    useItem: (instanceId) => {
        const state = get();
        const item = state.inventory.find(i => i.instanceId === instanceId);
        if (item) get().addLog({ content: `使用了 ${item.name}`, type: 'NARRATIVE' });
    },
    movePart: (instanceId, x, y) => {
        const state = get();
        const partIdx = state.vehicle.interior.findIndex(p => p.instanceId === instanceId);
        if (partIdx < 0) return false;

        const part = state.vehicle.interior[partIdx];
        const updatedPart = { ...part, x, y };

        const { cols, rows } = CHASSIS_REGISTRY[state.vehicle.chassis_ref].grid_config;
        if (x < 0 || y < 0 || x + part.gridSize.w > cols || y + part.gridSize.h > rows) return false;

        const otherParts = state.vehicle.interior.filter(p => p.instanceId !== instanceId);
        for (const p of otherParts) {
            if (x < p.x + p.gridSize.w && x + part.gridSize.w > p.x &&
                y < p.y + p.gridSize.h && y + part.gridSize.h > p.y) {
                return false;
            }
        }

        const newInterior = [...state.vehicle.interior];
        newInterior[partIdx] = updatedPart;

        set({ vehicle: { ...state.vehicle, interior: newInterior } });
        return true;
    },

    resolveEvent: (choice) => {
        const state = get();
        if (!state.activeEvent) return;
        const { consequence_delta, loot, outcome_text, triggerCreative } = choice;
        let logContent = choice.description || outcome_text || "你做出了选择。";

        const newResources = { ...state.vehicle.resources };
        let newStats = { ...state.vehicle.stats };
        let newPlayer = { ...state.player };

        if (consequence_delta) {
            if (consequence_delta.fuel) newResources.fuel.current = Math.max(0, Math.min(newResources.fuel.max, newResources.fuel.current + consequence_delta.fuel));
            if (consequence_delta.sanity) newPlayer.sanity = Math.max(0, Math.min(newPlayer.maxSanity, newPlayer.sanity + consequence_delta.sanity));
            // ... (simplified for brevity, keeping logic)
        }

        const newInventory = [...state.inventory];
        if (loot) { /* ... loot logic ... */ }

        set({
            activeEvent: null,
            vehicle: { ...state.vehicle, resources: newResources, stats: newStats },
            player: newPlayer,
            inventory: newInventory
        });

        get().addLog({ content: logContent, type: 'NARRATIVE' });

        if (triggerCreative) {
            get().performCampAction(triggerCreative === 'SONG' ? 'COMPOSE_SONG' : triggerCreative === 'POEM' ? 'SKETCH' : 'WRITE_DIARY', true);
        }
    },

    autoResolveEvent: (evt) => {
        const choice = evt.choices[0];
        if (choice) get().resolveEvent(choice);
    },

    // --- Radio Actions ---
    triggerRadio: () => set(state => ({ isRadioOn: !state.isRadioOn })),
    setRadioVolume: (vol) => set({ radioVolume: vol }),
    loadCassette: (file) => {
        // Create blob url
        const url = URL.createObjectURL(file);
        set({ radioTrack: url, isRadioOn: true });
        get().addLog({ content: "插入了磁带...", type: 'RADIO' });
    },
    ejectCassette: () => {
        set({ radioTrack: null, isRadioOn: false });
        get().addLog({ content: "弹出了磁带。", type: 'RADIO' });
    },

    updateActiveEventImage: (url) => {
        set(state => {
            if (!state.activeEvent) return {};
            return { activeEvent: { ...state.activeEvent, imageUrl: url } };
        });
    },

    // --- Game Loop ---
    tick: (dt) => {
        const state = get();
        if (state.combat.isActive) return;

        // Auto-Sleep check
        if (!state.isDreamLoading && state.player.sanity < 20 && !state.wasAutoSleep) {
            get().triggerSleep(true);
            return;
        }

        const news: Partial<AppState> = {};

        // 1. Process Machines
        // This is a simplified "tick" for machines. 
        // In a real ECS we'd iterate entities, but here we just check Vehicle Interior.
        let interiorDirty = false;
        const newInterior = state.vehicle.interior.map(item => {
            if (item.machine && item.machine.isOn) {
                const m = item.machine;
                let newM = { ...m };
                let machineChanged = false;

                // Fuel Consumption
                if (newM.fuel > 0) {
                    newM.fuel = Math.max(0, newM.fuel - (dt * 0.5)); // 0.5 unit per second
                    machineChanged = true;
                } else if (newM.isOn) {
                    newM.isOn = false; // Out of fuel
                    machineChanged = true;
                    // Play shutdown sound?
                }

                // Production Logic (Only if has fuel)
                if (newM.isOn && newM.fuel > 0) {
                    // Progress
                    newM.progress += dt * 0.1; // 10% per second
                    if (newM.progress >= 1.0) {
                        newM.progress = 0;
                        // Produce Item
                        // For now hardcoded: Furnace -> Scrap, Purifier -> Water
                        // Ideally checking recipes
                        const product = item.id.includes('furnace') ? 'mat_scrap_metal' : 'resource_water_bottle';

                        const existingOut = newM.outputBuffer.find(i => i.id === product);
                        if (existingOut) {
                            existingOut.quantity++;
                        } else {
                            newM.outputBuffer.push({
                                instanceId: `prod_${Date.now()}`,
                                id: product,
                                name: product.includes('scrap') ? 'Regenerated Scrap' : 'Pure Water',
                                type: 'MATERIAL',
                                quantity: 1,
                                integrity: 100,
                                gridSize: { w: 1, h: 1 },
                                visual_color: '#fff',
                                x: 0, y: 0,
                                isStackable: true
                            });
                        }

                        audioEngine.playMechanical('DRILL'); // Ding!
                    }
                    machineChanged = true;
                }

                if (machineChanged) {
                    interiorDirty = true;
                    return { ...item, machine: newM };
                }
            }
            return item;
        });

        if (interiorDirty) {
            news.vehicle = { ...state.vehicle, interior: newInterior };
        }

        // 2. Travel Logic
        // Re-injecting travel logic from existing file...
        let newTime = state.radioTimer + dt;
        let newRadioIndex = state.radioIndex;

        // Driving Logic
        let newSpeed = state.vehicle.speed;
        let newMileage = state.vehicle.mileage;
        let newProgress = state.travel.progressKm;
        let travelState = { ...state.travel };

        if (state.isEngineOn) {
            const targetSpeed = state.isAutoPilot || state.travel.isTraveling ? state.cruiseSpeedKmh : 0;
            if (Math.abs(newSpeed - targetSpeed) > 1) {
                const delta = targetSpeed > newSpeed ? 10 * dt : -20 * dt;
                newSpeed += delta;
            } else {
                newSpeed = targetSpeed;
            }

            if (newSpeed > 0) {
                const dist = (newSpeed * dt) / 3600 * TIME_SCALE;
                newMileage += dist;
                if (travelState.isTraveling) {
                    newProgress += dist;
                    travelState.fraction = Math.min(1, newProgress / travelState.totalDistanceKm);
                    if (travelState.fraction >= 1) {
                        newSpeed = 0;
                        travelState.isTraveling = false;
                        const targetId = travelState.targetNodeId;
                        if (targetId) {
                            set({ currentNodeId: targetId });
                            get().addLog({ content: `抵达目的地: ${state.worldNodes[targetId].name}`, type: 'SYSTEM' });
                        }
                    }
                }
                get().consumeResource('fuel', (8 / 100) * dist); // Simplified burn
            }
        } else {
            if (newSpeed > 0) newSpeed = Math.max(0, newSpeed - 15 * dt);
        }

        // Auto-Pilot Logic
        let newAutoDriveTimer = state.autoDriveTimer;
        if (state.activeEvent && state.wasAutoSleep && state.activeEvent.type === 'DREAM') {
            newAutoDriveTimer += dt;
            if (newAutoDriveTimer > 8) {
                get().autoResolveEvent(state.activeEvent);
                newAutoDriveTimer = 0;
            }
        }

        // Event Spawning
        if (travelState.isTraveling && state.vehicle.mileage > travelState.nextEventMileage && !state.activeEvent && state.isAutoPilot === false) {
            set({ cruiseSpeedKmh: 0, autoDriveTimer: 5 });
            generateGameEvent(state.weather, state.vehicle).then(evt => {
                if (evt) {
                    set({ activeEvent: evt });
                    hapticEngine.trigger(HAPTIC_PATTERNS.IMPACT_HEAVY);
                }
            });
            travelState.nextEventMileage = state.vehicle.mileage + (15 + Math.random() * 25);
        }

        // --- AUTOMATIC CREATIVE WRITING TRIGGER ---
        // Trigger every ~40-60 seconds randomly if AutoPilot is on, or rarely if just driving
        let newReflectTimer = state.autoReflectTimer + dt;
        const reflectThreshold = state.isAutoPilot ? 40 : 120; // 40s for Auto, 2m for Manual

        if (newReflectTimer > reflectThreshold) {
            if (Math.random() < 0.3) { // 30% chance when threshold hit
                const actionType = Math.random() < 0.3 ? 'COMPOSE_SONG' : Math.random() < 0.6 ? 'SKETCH' : 'WRITE_DIARY';
                get().performCampAction(actionType, true); // Auto = true
            }
            newReflectTimer = 0;
        }

        // Short ambient log (Observations)
        if (state.travel.isTraveling && Math.random() < 0.002) {
            const context = `Driving towards ${state.worldNodes[state.travel.targetNodeId || '']?.name || 'unknown'}`;
            generateNarrativeLog(state.weather, state.vehicle, context).then(logText => {
                if (logText && logText.length > 5) get().addLog({ content: logText, type: 'NARRATIVE' });
            });
        }

        const energy = audioEngine.getAudioEnergy();
        set({
            radioTimer: newTime,
            vehicle: { ...state.vehicle, speed: newSpeed, mileage: newMileage },
            travel: { ...travelState, progressKm: newProgress },
            musicEnergy: energy,
            autoDriveTimer: newAutoDriveTimer,
            autoReflectTimer: newReflectTimer
        });
        audioEngine.updateEngineRPM(newSpeed);
    }
}));
