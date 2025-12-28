
import { get, set } from 'idb-keyval';
import { VehicleState, LogEntry, PlayerState, InventoryItem } from '../types';

const DB_KEY_V1 = 'pu_save_v2';

interface SaveData {
  version: number;
  timestamp: number;
  vehicle: VehicleState;
  logs: LogEntry[];
  mileage: number;
  player: PlayerState;
  inventory: InventoryItem[];
}

/**
 * Phase 4: Asynchronous Persistence Layer
 * Uses IndexedDB to store binary/large object data without blocking the main thread.
 */
export const storageService = {
  async save(data: { vehicle: VehicleState, logs: LogEntry[], player: PlayerState, inventory: InventoryItem[] }) {
    try {
      const payload: SaveData = {
        version: 1,
        timestamp: Date.now(),
        vehicle: data.vehicle,
        logs: data.logs.slice(-50), // Keep last 50 logs
        mileage: data.vehicle.mileage,
        player: data.player,
        inventory: data.inventory
      };
      await set(DB_KEY_V1, payload);
      // console.debug('[Persistence] Game saved to IndexedDB');
    } catch (e) {
      console.error('[Persistence] Save failed', e);
    }
  },

  async load(): Promise<Partial<SaveData> | null> {
    try {
      const data = await get<SaveData>(DB_KEY_V1);
      if (!data) return null;

      // Migration logic would go here in future versions
      // if (data.version < 2) { ...migrate }

      return data;
    } catch (e) {
      console.error('[Persistence] Load failed', e);
      return null;
    }
  }
};
