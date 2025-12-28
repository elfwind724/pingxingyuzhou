
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface ForecastItem {
  time: string; // HH:MM
  code: number;
  temp: number;
}

export interface WeatherState {
  code: number;
  temperature: number;
  isDay: boolean;
  description: string;
  forecast: ForecastItem[]; // Future weather
}

// --- Phase 7: Combat System Types ---
export type LimbType = 'HEAD' | 'TORSO' | 'ARMS' | 'LEGS';
export type BiomeType = 'URBAN' | 'HOSPITAL' | 'UNIVERSITY' | 'BRIDGE' | 'INDUSTRIAL' | 'HIGHWAY' | 'WILDERNESS' | 'LANDMARK' | 'COMMERCIAL' | 'DESERT' | 'SNOW_PLAINS' | 'STEPPE';

export interface LimbStatus {
  hp: number;
  maxHp: number;
  armor: number; // Damage reduction value
  coverage: number; // 0.0 - 1.0 (Hit chance on armor)
  isCrippled: boolean;
}

// --- Phase 8: Skills System ---
export type SkillType = 'mechanics' | 'electronics' | 'survival' | 'first_aid' | 'cooking';

export interface PlayerState {
  hp: number;
  maxHp: number;
  hunger: number;
  maxHunger: number;
  thirst: number;
  maxThirst: number;
  // New Sanity System
  sanity: number;
  maxSanity: number;

  // Phase 7: Combat Stats
  ap: number; // Action Points
  maxAp: number;
  posture: 'STANDING' | 'PRONE' | 'STUNNED';
  limbs?: Record<LimbType, LimbStatus>;
  // Phase 8: Skills
  skills: Record<SkillType, number>; // 0 - 10
}

export interface InventoryItem extends GridItem {
  quantity: number;
}

// --- Crafting Queue ---
export interface CraftingJob {
  id: string;
  recipeId: string;
  recipeName: string;
  resultId: string;
  resultCount: number;
  progress: number; // 0 to 1
  totalTime: number; // seconds
  elapsedTime: number; // seconds
}

// --- Resource Pool Architecture ---
export interface ResourceState {
  current: number;
  max: number; // Calculated dynamically
}

export interface VehicleResources {
  fuel: ResourceState;
  water: ResourceState;
  food: ResourceState;
  battery: ResourceState;
}

// --- Grid & Inventory ---
export interface GridItem {
  instanceId: string;
  id: string; // Reference to PartDefinition ID
  name: string;
  type: string; // 'UTILITY' | 'ENGINE' | 'FURNITURE' | 'STORAGE' | 'CONSUMABLE' | 'MATERIAL' | 'TOOL'
  integrity: number;
  gridSize: { w: number; h: number };
  visual_color: string;
  x: number;
  y: number;
  description?: string;
  base_weight_kg?: number;
  // For consumables
  restore?: {
    hunger?: number;
    thirst?: number;
    hp?: number;
    sanity?: number; // Added for content compat
  };
  // Static content effect mapping
  hp?: number;
  sanity?: number;
  // Automation System
  machine?: MachineState;
}

export interface MachineState {
  isOn: boolean;
  fuel: number; // Current fuel buffer (0-100)
  maxFuel: number;
  progress: number; // 0-1
  activeRecipeId?: string;
  inputBuffer: InventoryItem[]; // Items inside machine
  outputBuffer: InventoryItem[]; // Products
}

// --- Vehicle & Definitions ---

export interface ModifierResources {
  fuel?: number;
  water?: number;
  food?: number;
  battery?: number;
}

export interface ModifierStats {
  drag_coefficient?: number;
  weight_kg?: number;
}

export interface PartModifiers {
  resource_capacity_add?: ModifierResources;
  stat_mult?: ModifierStats;
}

// Phase 8: Material & Crafting Definitions
export type MaterialType = 'steel' | 'plastic' | 'copper' | 'electronics' | 'organic' | 'fabric' | 'glass';

export interface PartDefinition {
  id: string;
  name: string;
  type: string;
  description: string;
  gridSize: { w: number; h: number };
  base_weight_kg: number;
  visual_color: string;
  price?: number; // Economy: Base value in Scrap Metal
  modifiers?: PartModifiers;
  restore?: {
    hunger?: number;
    thirst?: number;
    hp?: number;
  };
  effects?: {
    hunger?: number;
    thirst?: number;
    hp?: number;
    sanity?: number;
  };
  // Crafting Props
  materials?: Partial<Record<MaterialType, number>>; // How much raw material constitutes this item
  toolQuality?: number; // If this item is a tool, what level? (e.g., Wrench = 1, Toolkit = 2)
  isStackable?: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  resultId: string;
  resultCount: number;
  category: 'survival' | 'mechanics' | 'electronics' | 'cooking';
  stationTier: number; // 0 = Hand, 1 = Basic Bench, 2 = Advanced Bench
  skills: { type: SkillType; level: number }[];
  ingredients: { itemId: string; count: number }[];
  tools?: { quality: number; consumed: boolean }[]; // Simplified tool check
  energyCost?: number; // Battery drain
  timeCostMinutes: number;
  description: string;
}

export interface ChassisDefinition {
  id: string;
  name: string;
  description: string;
  base_stats: {
    weight_kg: number;
    drag_coefficient: number;
  };
  base_capacities: {
    fuel: number;
    water: number;
    food: number;
    battery: number;
  };
  grid_config: { rows: number; cols: number };
}

export interface VehicleState {
  instance_id: string;
  name: string;
  chassis_ref: string;
  stats: {
    total_weight_kg: number;
    drag_coefficient: number;
    integrity_overall: number;
  };
  resources: VehicleResources;
  interior: GridItem[];
  speed: number;
  mileage: number;
}

// --- Events & World ---

export interface EventChoice {
  id: string;
  text: string;
  description: string;
  consequence_delta?: Partial<Record<keyof VehicleResources | 'integrity' | 'sanity' | 'hp' | 'hunger' | 'thirst', number>>;
  req?: { item?: string; skill?: string }; // Added requirement logic
  loot?: string[]; // Added loot rewards
  outcome_text?: string; // Text for static events
  triggerCreative?: 'SONG' | 'POEM' | 'DIARY'; // NEW: Triggers AI generation
}

export interface GameEvent {
  id: string;
  type: 'HAZARD' | 'OPPORTUNITY' | 'MYSTERY' | 'WEATHER' | 'TRADE' | 'SCAVENGE' | 'DREAM' | 'LIFE'; // Added LIFE
  title: string;
  description: string; // Used as text prompt for image gen
  text?: string; // Content text
  choices: EventChoice[];
  imageUrl?: string; // For Generated Image
  imagePrompt?: string; // Specific prompt for image gen
}

export interface LogEntry {
  id: string;
  timestamp: string;
  content: string;
  type: 'SYSTEM' | 'NARRATIVE' | 'ALERT' | 'RADIO' | 'COMBAT' | 'CRAFTING' | 'AUTO' | 'TRADE' | 'DREAM' | 'CREATIVE'; // Added CREATIVE
  style?: string; // CSS style string for rich text
}

export interface SearchContainer {
  id: string;
  name: string;
  type: 'LOCKER' | 'CRATE' | 'DEVICE';
  lootTableId: string;
  difficulty: number;
  isSearched: boolean;
}

export interface NPC {
  id: string;
  name: string;
  role: string; // e.g. 'Mechanic', 'Wanderer'
  description: string;
  dialogue: string[]; // Random greeting lines
  inventory: string[]; // List of ITEM IDs they sell
  visual_color: string; // Avatar bg color
}

// Major Cities for the Route System
export interface MajorNodeDefinition {
  id: string;
  name: string;
  realName: string;
  description: string;
  geo: { lat: number; lng: number };
  biome: BiomeType;
}

export interface WorldNode {
  id: string;
  name: string;
  realName: string;
  description: string;
  lore?: string; // Parallel universe history/description
  geo: { lat: number; lng: number };
  sector: 'WUCHANG' | 'HANKOU' | 'HANYANG' | 'BRIDGE' | 'OUTSKIRTS' | 'HIGHWAY_G4' | 'HIGHWAY_G50' | 'WILDERNESS' | 'ROUTE_SilkRoad';
  type: BiomeType;
  visited: boolean;
  hazardLevel: number;
  containers: SearchContainer[];
  npcIds?: string[]; // NPCs present at this node
  isMajorHub?: boolean; // Is this a fixed story point?

  // Graph Connectivity
  connections: string[]; // IDs of connected nodes (Roads)
  roadCondition: number; // 0-1 (1 is highway, 0.2 is dirt track). Affects max speed.
}

export interface LootItem {
  id: string;
  chance: number;
  min: number;
  max: number;
}

export interface LootTable {
  id: string;
  items: LootItem[];
}

// Sprint 6.2: Real-time Travel State
export interface TravelState {
  isTraveling: boolean;
  startNodeId: string | null;
  targetNodeId: string | null;
  progressKm: number; // Distance traveled from start
  totalDistanceKm: number;
  fraction: number; // 0.0 to 1.0
  lastScavengeMileage: number; // Mileage when last roadside scavenge happened
  nextEventMileage: number; // Mileage to trigger next event
  pathHistory: string[]; // List of Node IDs visited in order

  // Route System
  routeIndex: number; // Current index in MAJOR_NODES
  nextMajorNodeId: string | null; // The ID of the next big city we are heading towards
  globalDestination: {
    name: string;
    geo: { lat: number, lng: number };
    totalDistKm: number;
  }
}


export interface CombatEntity {
  id: string;
  name: string;
  type: 'PLAYER' | 'ENEMY';
  hp: number; // Global HP (Death trigger)
  maxHp: number;
  ap: number;
  maxAp: number;
  posture: 'STANDING' | 'PRONE' | 'STUNNED';
  limbs: Record<LimbType, LimbStatus>;
  intent?: string; // What the enemy plans to do

  // Vehicle Combat Props
  vehicleIntegrity?: number; // If enemy has a car
  vehicleName?: string;
}

export interface CombatState {
  isActive: boolean;
  turn: 'PLAYER' | 'ENEMY';
  biome: BiomeType;
  isVehicleCombat: boolean; // Chase mode?
  chaseZone: number; // 0 (Close) - 4 (Far/Escape)
  enemy: CombatEntity | null;
  logs: LogEntry[];
  distance?: number;
}

export interface CombatMove {
  id: string;
  name: string;
  apCost: number;
  description: string;
  damageMin: number;
  damageMax: number;
  hitChance: number;
  targetLimb?: LimbType; // If specific
  effect?: 'STUN' | 'KNOCKDOWN' | 'BLEED';
  requiresVehicle?: boolean; // Chase move?
  chaseDelta?: number; // Change zone
}

// --- Store ---

// --- Crafting & Inventory ---

export interface InventoryItem extends Omit<GridItem, 'x' | 'y'> {
  quantity: number;
  isStackable?: boolean;
}

export interface RecipeIngredient {
  itemId: string;
  count: number;
}

export interface RecipeResult {
  itemId: string;
  count: number;
}

export interface Recipe {
  id: string;
  name: string; // Added to match data
  stationTier: number;
  category: 'PART' | 'CONSUMABLE' | 'MATERIAL' | 'cooking' | 'survival' | 'mechanics' | 'electronics'; // Expanded categories
  ingredients: RecipeIngredient[];
  resultId: string;
  resultCount: number;
  skills: { type: SkillType; level: number }[];
  energyCost?: number;
  timeCostMinutes: number; // Changed from craftTimeMs to match data
  description?: string;
}

export interface CraftingJob {
  id: string;
  recipeId: string;
  progress: number;
  startTime: number;
}

export interface AppState {
  isHydrated: boolean;
  hasInteraction: boolean;
  viewMode: 'DASHBOARD' | 'LOCATION' | 'COMBAT' | 'INTERIOR' | 'WORKBENCH' | 'INTERACTION' | 'MAP' | 'PROFILE';

  // Driving Logic
  isEngineOn: boolean;
  isAutoPilot: boolean;
  cruiseSpeedKmh: number;
  travel: TravelState;

  // Auto-Pilot
  autoDriveTimer: number;
  autoReflectTimer: number;

  // Radio Logic
  isRadioOn: boolean;
  radioVolume: number;
  radioIndex: number;
  radioTimer: number;
  radioTrack: string | null;
  musicEnergy: number;

  entropy: number;
  activeEvent: GameEvent | null;
  location: Coordinates | null;

  // State Locks
  isDreamLoading: boolean;
  wasAutoSleep: boolean;


  // NPC Interaction
  activeNpcId: string | null;
  activeNpcChat: { role: 'user' | 'assistant'; content: string }[];

  weather: WeatherState;
  vehicle: VehicleState;

  // Survival
  player: PlayerState;
  inventory: InventoryItem[];
  craftingQueue: CraftingJob[];

  // Combat
  combat: CombatState;

  worldNodes: Record<string, WorldNode>;
  currentNodeId: string;
  logs: LogEntry[];

  // Phase 5: Grid Edit Mode
  isGridEditMode: boolean;

  // Phase 6: Autonomous Survival
  isAutoSurvivalMode: boolean;
  toggleAutoSurvival: () => void;

  // Actions
  hydrateStore: () => Promise<void>;
  setInteraction: (val: boolean) => void;
  setViewMode: (mode: 'DASHBOARD' | 'INTERIOR' | 'LOGS' | 'LOCATION' | 'COMBAT' | 'WORKBENCH' | 'INTERACTION' | 'MAP' | 'PROFILE') => void;

  // Phase 5: Grid Edit Mode Toggle
  toggleGridEditMode: () => void;

  // Car Controls
  toggleEngine: () => void;
  toggleAutoPilot: () => void; // New Action
  setCruiseSpeed: (speed: number) => void;
  setNavigationTarget: (nodeId: string) => void;

  updateWeather: (weather: WeatherState) => void;
  setLocation: (location: Coordinates) => void;
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  consumeResource: (type: keyof VehicleResources, amount: number) => void;

  scavengeContainer: (nodeId: string, containerId: string) => void;
  useItem: (instanceId: string) => void;
  movePart: (instanceId: string, newX: number, newY: number) => boolean;
  resolveEvent: (choice: EventChoice) => void;
  tick: (dt: number) => void;

  // Radio
  triggerRadio: () => void; // Now toggles ON/OFF
  setRadioVolume: (vol: number) => void;
  loadCassette: (file: File) => void;
  ejectCassette: () => void;

  // Combat Actions
  startCombat: (forceVehicle?: boolean) => void;
  playerCombatAction: (moveId: string) => void;
  endCombat: (result: 'WIN' | 'LOSS' | 'FLEE') => void;

  // NPC Interaction Actions
  startInteraction: (npcId: string) => void;
  endInteraction: () => void;
  chatWithNPC: (topic: string) => Promise<void>;

  // New
  updateActiveEventImage: (url: string) => void;

  // Automation Actions
  toggleMachine: (instanceId: string) => void;
  feedMachine: (instanceId: string, fuelItemId?: string) => void;
  collectMachine: (instanceId: string) => void;

  // Crafting Actions
  craftItem: (recipeId: string) => void;
  salvageItem: (instanceId: string) => void;
  installItem: (instanceId: string) => void;
  uninstallPart: (instanceId: string) => void;
  cancelCrafting: (jobId: string) => void;
  autoResolveEvent: (evt: GameEvent) => void;

  // NEW: Survival
  performSurvivalAction: (action: 'FISH' | 'HUNT') => void;

  // Auto-Survival
  tryAutoConsume: () => void;
  tryAutoCook: () => void;

  setGlobalDestination: (name: string, lat: number, lng: number) => void;
  triggerSleep: (force?: boolean) => void; // Added force parameter for auto-sleep
}
