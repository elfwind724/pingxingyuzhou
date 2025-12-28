
import { PlayerState, InventoryItem, Recipe, GridItem, PartDefinition, VehicleState } from '../types';
import { ITEMS_DB } from '../data/content';
import { PART_DATABASE } from '../data/registry';

/**
 * Checks if the player has enough materials, skills, and correct station to craft.
 */
export function canCraft(
    recipe: Recipe, 
    player: PlayerState, 
    inventory: InventoryItem[], 
    vehicle: VehicleState
): { possible: boolean; reason?: string } {

    // 1. Check Station Tier
    // Check if vehicle has a workbench installed
    const hasWorkbench = vehicle.interior.some(p => p.id === 'part_workbench_basic'); // Hardcoded ID for now
    const currentTier = hasWorkbench ? 1 : 0;
    
    if (recipe.stationTier > currentTier) {
        return { possible: false, reason: "需要：工作台 (安装在车内)" };
    }

    // 2. Check Skills
    for (const s of recipe.skills) {
        const playerLevel = player.skills[s.type] || 0;
        if (playerLevel < s.level) {
            return { possible: false, reason: `技能不足: ${s.type} Lv.${s.level}` };
        }
    }

    // 3. Check Ingredients
    for (const ing of recipe.ingredients) {
        const count = inventory.filter(i => i.id === ing.itemId).length; // Simple count based on instances
        // Note: In a real system with stackable items, we'd sum quantities. 
        // Our inventory items currently have 'quantity' prop, let's use that.
        const totalQty = inventory
            .filter(i => i.id === ing.itemId)
            .reduce((sum, i) => sum + (i.quantity || 1), 0);
            
        if (totalQty < ing.count) {
            const def = ITEMS_DB[ing.itemId] || PART_DATABASE[ing.itemId];
            return { possible: false, reason: `缺少材料: ${def?.name || ing.itemId} (${totalQty}/${ing.count})` };
        }
    }

    // 4. Check Energy (Battery)
    if (recipe.energyCost && recipe.energyCost > 0) {
        if (vehicle.resources.battery.current < recipe.energyCost) {
            return { possible: false, reason: "电力不足" };
        }
    }

    return { possible: true };
}

/**
 * Calculates what materials are returned when salvaging an item.
 * Uses an entropy model: Yield = Base * Condition * Skill * Random
 */
export function calculateSalvageYield(
    item: GridItem, 
    player: PlayerState
): { materialId: string; count: number }[] {
    const def = ITEMS_DB[item.id] || PART_DATABASE[item.id];
    if (!def || !def.materials) return [];

    const results: { materialId: string; count: number }[] = [];
    
    // Skill factor (Mechanics)
    const mechSkill = player.skills.mechanics || 0;
    const efficiency = 0.4 + (mechSkill * 0.1); // Lv0 = 40%, Lv5 = 90%, Lv10 = 140%
    
    // Condition factor
    const condition = item.integrity || 0.5;

    // Iterate materials
    // Material mapping: 'steel' -> 'mat_scrap_metal', etc.
    const MAT_MAP: Record<string, string> = {
        'steel': 'mat_scrap_metal',
        'plastic': 'mat_plastic_chunks',
        'copper': 'mat_copper_wire',
        'electronics': 'mat_electronics',
        'fabric': 'mat_rag',
        'glass': 'mat_plastic_chunks' // Placeholder
    };

    Object.entries(def.materials).forEach(([matType, amount]) => {
        if (!amount) return;
        const targetId = MAT_MAP[matType];
        if (!targetId) return;

        // Formula
        const baseYield = amount * condition * efficiency;
        const randomness = (Math.random() * 0.4) - 0.2; // +/- 20%
        let finalCount = Math.floor(baseYield + randomness);

        // Always give at least 1 if base amount was decent and roll wasn't terrible
        if (finalCount < 1 && amount > 0.5 && Math.random() > 0.5) finalCount = 1;

        if (finalCount > 0) {
            results.push({ materialId: targetId, count: finalCount });
        }
    });

    return results;
}
