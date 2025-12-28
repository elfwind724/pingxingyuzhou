
import { AppState, PlayerState, VehicleState, GameEvent } from '../types';
import { useStore } from '../store';
import { generateNarrativeLog } from './zhipuService';

/**
 * The BRAIN of the Autonomous Agent.
 * Handles survival priorities:
 * 1. Critical Survival (Heal, Eat, Drink)
 * 2. Sanity Management (Sleep, Relax)
 * 3. Gameplay Loop (Drive, Scavenge, Craft)
 * 4. Narrative Generation (Internal Monologue)
 */
export const automationService = {

    // Internal state for cooldowns to avoid spam
    lastActionTime: 0,
    lastNarrativeTime: 0,
    actionCooldown: 2000, // 2 seconds between physical actions
    narrativeCooldown: 30000, // 30 seconds between thoughts

    tick: async (dt: number) => {
        const state = useStore.getState();
        if (!state.isAutoSurvivalMode || state.isDreamLoading) return;

        const now = Date.now();
        if (now - automationService.lastActionTime < automationService.actionCooldown) return;

        // --- 1. SURVIVAL CHECK ---
        if (state.player.hp < 50) {
            // Try to heal
            const med = state.inventory.find(i => (i.restore?.hp || 0) > 0);
            if (med) {
                automationService.performAction(`使用 ${med.name} 治疗`, () => {
                    useStore.getState().useItem(med.instanceId);
                });
                return;
            }
        }

        if (state.player.hunger < 30) {
            // Try to eat
            const food = state.inventory.find(i => (i.restore?.hunger || 0) > 0 || (i.effects?.hunger || 0) > 0);
            if (food) {
                automationService.performAction(`食用 ${food.name}`, () => {
                    useStore.getState().useItem(food.instanceId);
                });
                return;
            }
            // If no food, maybe scavenge?
        }

        if (state.player.thirst < 30) {
            const drink = state.inventory.find(i => (i.restore?.thirst || 0) > 0 || (i.effects?.thirst || 0) > 0);
            if (drink) {
                automationService.performAction(`饮用 ${drink.name}`, () => {
                    useStore.getState().useItem(drink.instanceId);
                });
                return;
            }
        }

        // --- 2. SANITY & SLEEP ---
        if (state.player.sanity < 20) {
            if (!state.isEngineOn) {
                automationService.performAction('精神崩溃边缘，尝试睡眠...', () => {
                    useStore.getState().triggerSleep(true);
                });
                return;
            } else {
                // Stop car to sleep?
                automationService.performAction('停车准备休息', () => {
                    useStore.getState().toggleEngine();
                });
                return;
            }
        }

        // --- 3. CORE LOOP ---
        // If an event is active, resolve it randomly (or smartly)
        if (state.activeEvent) {
            automationService.handleEvent(state.activeEvent);
            return;
        }

        // If at a location and not driving
        if (state.viewMode === 'LOCATION') {
            const node = state.worldNodes[state.currentNodeId];

            // A. Search Containers
            const unsearched = node.containers.find(c => !c.isSearched);
            if (unsearched) {
                automationService.performAction(`搜寻 ${unsearched.name}`, () => {
                    useStore.getState().scavengeContainer(node.id, unsearched.id);
                });
                return;
            }

            // B. Move on
            if (!state.travel.isTraveling) {
                // Find a target
                const connected = node.connections || [];
                if (connected.length > 0) {
                    const nextId = connected[Math.floor(Math.random() * connected.length)];
                    automationService.performAction(`设定导航前往 ${state.worldNodes[nextId]?.name}`, () => {
                        useStore.getState().setNavigationTarget(nextId);
                        useStore.getState().setViewMode('DASHBOARD');
                    }, 1000);
                    return;
                }
            }
        }

        // If in Dashboard
        if (state.viewMode === 'DASHBOARD') {
            // Start engine if needed
            if (!state.isEngineOn && state.vehicle.resources.fuel.current > 0) {
                automationService.performAction('启动引擎', () => useStore.getState().toggleEngine());
                return;
            }

            // Toggle Auto-Pilot if moving
            if (state.isEngineOn && !state.isAutoPilot && (state.travel.targetNodeId || state.vehicle.speed > 0)) {
                automationService.performAction('开启自动驾驶', () => useStore.getState().toggleAutoPilot());
                return;
            }

            // If idle and static, maybe go to interior to craft?
            if (!state.travel.isTraveling && state.isEngineOn && Math.random() < 0.1) {
                // Randomly check interior
                useStore.getState().setViewMode('INTERIOR');
                return;
            }
        }

        // --- 4. NARRATIVE GENERATION ---
        if (now - automationService.lastNarrativeTime > automationService.narrativeCooldown) {
            automationService.lastNarrativeTime = now;
            // Generate a thought
            const thought = await generateNarrativeLog(
                state.weather,
                state.vehicle,
                `自动模式：正在${state.viewMode === 'DASHBOARD' ? (state.isEngineOn ? '驾驶' : '休息') : '探索'}。`
            );
            if (thought) {
                useStore.getState().addLog({ content: `[心声] ${thought}`, type: 'NARRATIVE' });
            }
        }
    },

    performAction: (log: string, action: () => void, cooldownOverride?: number) => {
        console.log(`[AutoAgent] ${log}`);
        useStore.getState().addLog({ content: `(AI) ${log}`, type: 'SYSTEM' });
        action();
        automationService.lastActionTime = Date.now() + (cooldownOverride || 0);
    },

    handleEvent: (event: GameEvent) => {
        // Simple logic: pick the first safe choice, or random
        // Avoid choices that kill us if possible
        const choices = event.choices;

        // Prefer choices with loot or sanity 
        // This is a naive heuristic
        let bestChoice = choices[0];

        // Artificial delay for reading
        automationService.performAction(`处理事件: ${event.title}`, () => {
            useStore.getState().resolveEvent(bestChoice);
        });
    }
};
