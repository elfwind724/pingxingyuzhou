

import { CombatEntity, LimbStatus, LimbType, CombatMove, BiomeType } from '../types';

export const INITIAL_LIMBS: Record<LimbType, LimbStatus> = {
    HEAD: { hp: 20, maxHp: 20, armor: 0, coverage: 0, isCrippled: false },
    TORSO: { hp: 60, maxHp: 60, armor: 0, coverage: 0, isCrippled: false },
    ARMS: { hp: 40, maxHp: 40, armor: 0, coverage: 0, isCrippled: false },
    LEGS: { hp: 40, maxHp: 40, armor: 0, coverage: 0, isCrippled: false },
};

// Phase 7 Extended Move Set
export const COMBAT_MOVES: Record<string, CombatMove> = {
    // --- INFANTRY MOVES ---
    'unarmed_punch': {
        id: 'unarmed_punch', name: '直拳 (Jab)', apCost: 30, description: '快速的试探性攻击。',
        damageMin: 3, damageMax: 6, hitChance: 0.9,
    },
    'unarmed_kick': {
        id: 'unarmed_kick', name: '踢击 (Kick)', apCost: 60, description: '力量较大，有可能击倒对手。',
        damageMin: 8, damageMax: 15, hitChance: 0.75, effect: 'KNOCKDOWN'
    },
    'flee': {
        id: 'flee', name: '逃离 (Flee)', apCost: 100, description: '尝试脱离战斗。',
        damageMin: 0, damageMax: 0, hitChance: 0.5
    },

    // --- VEHICLE CHASE MOVES ---
    'vehicle_ram': {
        id: 'vehicle_ram', name: '撞击 (Ram)', apCost: 50, description: '猛打方向盘撞向敌车。需要极近距离 (Zone 0)。',
        damageMin: 20, damageMax: 40, hitChance: 0.6, requiresVehicle: true, chaseDelta: 0,
    },
    'vehicle_accelerate': {
        id: 'vehicle_accelerate', name: '加速 (Gas)', apCost: 40, description: '尝试拉开距离。',
        damageMin: 0, damageMax: 0, hitChance: 0.8, requiresVehicle: true, chaseDelta: 1,
    },
    'vehicle_close_in': {
        id: 'vehicle_close_in', name: '逼近 (Close In)', apCost: 40, description: '尝试拉近距离以进行跳帮或撞击。',
        damageMin: 0, damageMax: 0, hitChance: 0.8, requiresVehicle: true, chaseDelta: -1,
    },
    'vehicle_pit': {
        id: 'vehicle_pit', name: '美式截停 (PIT)', apCost: 80, description: '撞击敌车后轮。极高风险。',
        damageMin: 30, damageMax: 60, hitChance: 0.4, requiresVehicle: true, chaseDelta: 0, effect: 'STUN'
    }
};

const BIOME_ENEMIES: Record<BiomeType, { name: string, hp: number, desc: string }[]> = {
    'HOSPITAL': [
        { name: '变异零号病人', hp: 120, desc: '身穿拘束衣，移动速度极快。' },
        { name: '失控的外科医用机器人', hp: 80, desc: '挥舞着生锈的手术刀。' }
    ],
    'UNIVERSITY': [
        { name: '被感染的留学生', hp: 50, desc: '成群结队，虽然弱小但数量众多。' },
        { name: '实验室安保机甲', hp: 150, desc: '重型护甲，装备防暴镇压器。' }
    ],
    'BRIDGE': [
        { name: '大桥劫匪', hp: 70, desc: '占据高点，手持弩箭。' },
        { name: '堵路暴徒', hp: 60, desc: '试图用路障逼停你的车辆。' }
    ],
    'INDUSTRIAL': [
        { name: '拾荒者头目', hp: 100, desc: '穿着自制的废铁盔甲。' },
        { name: '野狗群阿尔法', hp: 40, desc: '因为化学污染而体型巨大的野兽。' }
    ],
    'URBAN': [
        { name: '绝望的幸存者', hp: 40, desc: '为了食物不择手段。' },
        { name: '游荡尸群', hp: 30, desc: '行动缓慢，但不知疲倦。' }
    ],
    'HIGHWAY': [
        { name: '公路掠夺者', hp: 90, desc: '驾驶着重改装的皮卡车。' },
        { name: '狂暴飞车党', hp: 60, desc: '速度极快，善于缠斗。' }
    ],
    'WILDERNESS': [
        { name: '变异野狼', hp: 50, desc: '长着双头的凶猛野兽。' },
        { name: '迷失的疯子', hp: 40, desc: '在荒野中游荡太久，已经失去了人性。' }
    ],
    'LANDMARK': [
        { name: '精英守卫', hp: 110, desc: '装备精良的前军事人员。' },
        { name: '古代自动防卫炮塔', hp: 150, desc: '依然运作的旧时代遗物。' }
    ],
    'COMMERCIAL': [
        { name: '商场保安尸变体', hp: 70, desc: '依然穿着制服，手里拿着警棍。' },
        { name: '贪婪的拾荒者', hp: 50, desc: '背着大包小包，不想分享任何东西。' }
    ],
    'DESERT': [
        { name: '沙虫幼体', hp: 60, desc: '潜伏在沙丘之下，能突然跃出攻击。' },
        { name: '干尸掠夺者', hp: 80, desc: '因为长期脱水而变得疯狂，皮肤像皮革一样坚硬。' }
    ],
    'SNOW_PLAINS': [
        { name: '雪原行者', hp: 100, desc: '身披白色伪装，难以在暴风雪中发现。' },
        { name: '冻僵的巨熊', hp: 180, desc: '体型巨大，虽然动作迟缓但力量惊人。' }
    ],
    'STEPPE': [
        { name: '游牧骑兵', hp: 90, desc: '骑着变异马匹，擅长游击战术。' },
        { name: '草原狼群', hp: 50, desc: '成群结队，配合默契。' }
    ]
};

export function createEnemy(biome: BiomeType, isVehicleCombat: boolean): CombatEntity {
    const pool = BIOME_ENEMIES[biome] || BIOME_ENEMIES['URBAN'];
    const template = pool[Math.floor(Math.random() * pool.length)];
    
    // Vehicle Combat Enemy Modifier
    const vehicleName = isVehicleCombat ? 
        (Math.random() > 0.5 ? '改装皮卡' : '重型机车') : undefined;
    const vehicleHp = isVehicleCombat ? 200 : 0;

    return {
        id: `enemy_${Date.now()}`,
        name: template.name,
        type: 'ENEMY',
        hp: template.hp,
        maxHp: template.hp,
        ap: 100,
        maxAp: 100,
        posture: 'STANDING',
        limbs: JSON.parse(JSON.stringify(INITIAL_LIMBS)),
        intent: 'Aggressive',
        vehicleName: vehicleName,
        vehicleIntegrity: vehicleHp
    };
}

export function calculateDamage(
    attacker: CombatEntity,
    defender: CombatEntity,
    move: CombatMove,
    chaseZone: number = 0
): { 
    damage: number, 
    targetLimb: LimbType, 
    isHit: boolean, 
    log: string, 
    isCrit: boolean, 
    newZone?: number,
    triggeredEffect?: 'STUN' | 'KNOCKDOWN' | 'BLEED'
} {
    let logStr = "";
    
    // 0. Chase Logic Checks
    if (move.requiresVehicle) {
        // Range Check
        if (move.id === 'vehicle_ram' && chaseZone > 0) {
            return { damage: 0, targetLimb: 'TORSO', isHit: false, log: "距离太远，无法撞击！你需要逼近(Zone 0)。", isCrit: false };
        }
    }

    // 1. Hit Check
    const roll = Math.random();
    let hitMod = 0;
    if (defender.posture === 'PRONE') hitMod = 0.2; 
    if (attacker.posture === 'STUNNED') hitMod = -0.5; // Stunned attackers miss often

    if (roll > move.hitChance + hitMod) {
        return { damage: 0, targetLimb: 'TORSO', isHit: false, log: "未命中！", isCrit: false };
    }

    // 2. Damage Calc
    let damage = Math.floor(move.damageMin + Math.random() * (move.damageMax - move.damageMin));
    let blocked = false;
    let limb: LimbType = move.targetLimb || 'TORSO';

    // Vehicle Combat Damage redirects to Vehicle Integrity mostly, unless Boarded
    if (move.requiresVehicle && defender.vehicleIntegrity && defender.vehicleIntegrity > 0) {
        logStr = `击中敌方载具！`;
        // Vehicle acts as armor
        return { damage: damage, targetLimb: 'TORSO', isHit: true, log: logStr, isCrit: false };
    }

    if (!move.targetLimb) {
        const r = Math.random();
        if (r < 0.1) limb = 'HEAD';
        else if (r < 0.5) limb = 'TORSO';
        else if (r < 0.75) limb = 'ARMS';
        else limb = 'LEGS';
    }

    // Armor
    const limbStatus = defender.limbs[limb];
    if (limbStatus.armor > 0 && Math.random() < limbStatus.coverage) {
        const originalDamage = damage;
        damage = Math.max(1, damage - limbStatus.armor);
        if (damage < originalDamage) blocked = true;
    }

    // Criticals & Effects
    let isCrit = false;
    let triggeredEffect = undefined;

    if (limb === 'HEAD' && Math.random() < 0.2) {
        damage *= 2;
        isCrit = true;
        logStr += " 头部暴击！";
    }
    
    // Stunned Logic
    if (defender.posture === 'STUNNED') {
        damage = Math.floor(damage * 1.5);
        isCrit = true;
    }

    // Apply Move Effects
    if (move.effect) {
        if (move.effect === 'KNOCKDOWN' && Math.random() < 0.4) {
             triggeredEffect = 'KNOCKDOWN';
             logStr += " 击倒目标！";
        }
        if (move.effect === 'STUN' && Math.random() < 0.3) {
             triggeredEffect = 'STUN';
             logStr += " 目标眩晕！";
        }
    }

    if (blocked) logStr += "被护甲阻挡！";
    if (move.requiresVehicle) {
         logStr += `造成 ${damage} 点车辆伤害。`;
    } else {
         logStr += `击中 ${limb === 'HEAD' ? '头部' : limb === 'TORSO' ? '躯干' : limb === 'ARMS' ? '手臂' : '腿部'} 造成 ${damage} 点伤害。`;
    }

    let nextZone = chaseZone;
    if (move.chaseDelta) {
        nextZone = Math.max(0, Math.min(4, chaseZone + move.chaseDelta));
        if (nextZone !== chaseZone) {
            logStr += move.chaseDelta > 0 ? " 距离拉开。" : " 距离拉近。";
        }
    }

    return { damage, targetLimb: limb, isHit: true, log: logStr, isCrit, newZone: nextZone, triggeredEffect };
}