
import { WeatherState, VehicleState, GameEvent, PlayerState, LogEntry } from '../types';
import { useStore } from '../store';

const ZHIPU_API_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions";
const MODEL_NAME = "glm-4-flash";

// Schema definitions for structured output
const EVENT_SCHEMA = {
    type: "object",
    properties: {
        id: { type: "string" },
        type: { type: "string", enum: ["HAZARD", "OPPORTUNITY", "MYSTERY", "WEATHER", "TRADE", "SCAVENGE", "DREAM"] },
        title: { type: "string" },
        description: { type: "string" },
        text: { type: "string" },
        choices: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    id: { type: "string" },
                    text: { type: "string" },
                    description: { type: "string" },
                    consequence_delta: {
                        type: "object",
                        properties: {
                            fuel: { type: "number" },
                            water: { type: "number" },
                            food: { type: "number" },
                            hp: { type: "number" },
                            sanity: { type: "number" }
                        }
                    },
                    req: {
                        type: "object",
                        properties: {
                            item: { type: "string" },
                            skill: { type: "string" }
                        }
                    },
                    triggerCreative: { type: "string", enum: ["SONG", "POEM", "DIARY"] }
                },
                required: ["id", "text", "description"]
            }
        }
    },
    required: ["type", "title", "description", "choices"]
};

// Safe JSON parser that handles markdown code blocks often returned by LLMs
const safeParseJSON = (text: string) => {
    try {
        // Clean markdown code blocks ```json ... ```
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("JSON Parse Error:", e, text);
        return null;
    }
};

export const getApiKey = () => {
    return localStorage.getItem('ZHIPU_API_KEY') || '';
};

export const setApiKey = (key: string) => {
    localStorage.setItem('ZHIPU_API_KEY', key);
};

// Generic Zhipu API Call
async function callZhipuAPI(messages: any[], jsonMode: boolean = false) {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API Key Missing");

    const payload: any = {
        model: MODEL_NAME,
        messages: messages,
        temperature: 0.7,
        max_tokens: 4096,
        top_p: 0.8
    };

    // Note: Zhipu current API might handle JSON mode differently via prompt instruction
    // strictly speaking, but we'll use system prompt enforcement for now as it's most robust across models 
    if (jsonMode) {
        payload.response_format = { type: "json_object" };
    }

    try {
        const response = await fetch(ZHIPU_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Zhipu API Error: ${response.status} - ${err}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error("Zhipu API Call Failed:", error);
        throw error;
    }
}

// 1. Narrative Log Generation
export async function generateNarrativeLog(weather: WeatherState, vehicle: VehicleState, context: string): Promise<string | null> {
    const prompt = `
    你是一个末日生存游戏《平行宇宙》的叙事AI。
    生成一条简短的、充满氛围感的日志（1-2句话），描述当前的驾驶体验或环境观察。
    风格：孤独、硬核、机械感、略带诗意。
    
    当前状态：
    - 天气：${weather.description} (${weather.temperature}°C)
    - 速度：${Math.floor(vehicle.speed)} km/h
    - 地点环境：${context}
    - 车辆状态：燃料 ${Math.floor(vehicle.resources.fuel.current)}L, 完整度 ${Math.floor(vehicle.stats.integrity_overall * 100)}%
    
    - 车辆状态：燃料 ${Math.floor(vehicle.resources.fuel.current)}L, 完整度 ${Math.floor(vehicle.stats.integrity_overall * 100)}%
    
    不要使用Markdown，直接返回纯文本。
    要求：必须使用中文生成。
    `;

    try {
        return await callZhipuAPI([{ role: "user", content: prompt }]);
    } catch (e) {
        return null;
    }
}

// 2. Event Generation
export async function generateGameEvent(weather: WeatherState, vehicle: VehicleState): Promise<GameEvent | null> {
    const prompt = `
    生成一个《平行宇宙》游戏的随机事件。
    输出必须是严格的 JSON 格式，符合以下 Schema。
    
    当前状态：
    - 天气：${weather.description}
    - 速度：${vehicle.speed.toFixed(0)} km/h
    - 熵值：高（危险迫近）
    
    事件类型偏好（根据速度）：${vehicle.speed > 80 ? 'HAZARD (高速危险)' : 'MYSTERY (奇异发现)'}
    
    要求：JSON中的所有文本字段（title, description, text, choices.text等）必须使用中文。
    
    JSON Schema:
    ${JSON.stringify(EVENT_SCHEMA, null, 2)}
    `;

    try {
        const result = await callZhipuAPI([
            { role: "system", content: "你是一个游戏引擎，只输出 JSON。" },
            { role: "user", content: prompt }
        ], true);

        const eventData = safeParseJSON(result);
        if (eventData) {
            return {
                ...eventData,
                id: Math.random().toString(36).substr(2, 9),
                imageUrl: '' // Image gen not supported yet
            };
        }
        return null;
    } catch (e) {
        console.error("Event Gen Failed", e);
        return null;
    }
}

// 3. Creative Writing
export async function generateCreativeText(
    type: 'DIARY' | 'POEM' | 'SONG',
    weather: WeatherState,
    player: PlayerState,
    context: string
): Promise<string> {
    const typeMap = {
        'DIARY': '一篇私人的日记',
        'POEM': '一首短诗',
        'SONG': '一段歌词'
    };

    const prompt = `
    请创作${typeMap[type]}。
    背景：世界由于未知的“平行干涉”而荒废，你独自一人驾驶着名为“流浪者号”的改装车，行驶在无尽的公路上。
    
    创作灵感：${context}
    当前心境（Sanity ${player.sanity}%）：${player.sanity < 50 ? '濒临崩溃、幻觉、绝望' : '坚韧、冷静、回忆'};
    天气：${weather.description}

    要求：
    - 中文创作
    - 深沉、末世风格
    - 200字以内
    - 使用HTML标签 <br/> 换行，<b> 加粗重点
    `;

    try {
        const text = await callZhipuAPI([{ role: "user", content: prompt }]);
        return text || "（思绪一片空白...）";
    } catch (e) {
        return "（太累了，无法集中精神...）";
    }
}

// 4. Dream Generation
export async function generateDreamSequence(player: PlayerState, weather: WeatherState): Promise<GameEvent | null> {
    const prompt = `
    玩家正在车里睡觉。生成一个奇异的【梦境事件】。
    
    玩家状态：Sanity ${player.sanity}%, Hunger ${player.hunger}%
    外界天气：${weather.description} (声音会渗入梦境)
    
    梦境主题：旧世界的记忆、对未知的恐惧、或者完全的超现实主义。
    
    你需要返回一个标准的 Event JSON，Type 为 "DREAM"。
    Choices 应该是 "醒来" 或 "继续沉睡" 或 "控制梦境"。
    Consequence 可以恢复 Sanity 或降低 Sanity。

    要求：JSON中的所有文本字段（title, description, text, choices.text等）必须使用中文。
    
    JSON Schema:
    ${JSON.stringify(EVENT_SCHEMA, null, 2)}
    `;

    try {
        const result = await callZhipuAPI([
            { role: "system", content: "你是一个造梦机器，只输出 JSON。" },
            { role: "user", content: prompt }
        ], true);
        return safeParseJSON(result);
    } catch (e) {
        return null;
    }
}

// 5. NPC Dialogue Generation
export async function generateNPCDialogue(
    npc: { name: string; role: string; description: string; dialogue: string[] },
    player: PlayerState,
    topic: string,
    history: { role: 'user' | 'assistant'; content: string }[]
): Promise<{ text: string; mood: string; trade_bonus?: number }> {
    const prompt = `
    你正在扮演游戏中的NPC "${npc.name}" (${npc.role})。
    你的设定：${npc.description}
    你的典型台词风格：${npc.dialogue.join(' | ')}
    
    玩家状态：
    - Sanity: ${player.sanity}%
    - Wealth: Has Scrap Metal?
    
    玩家刚刚说/问了："${topic}"
    
    请根据你的性格回答玩家。
    要求：
    1. 保持口语化，符合人设（例如张师傅粗鲁，李医生冷静）。
    2. 简短有力（50字以内）。
    3. 如果涉及交易，可以根据好感度给出 trade_bonus (0.8 ~ 1.2)。
    4. 必须使用中文回答。
    
    返回JSON格式：
    {
        "text": "你的回答内容",
        "mood": "NEUTRAL" | "ANGRY" | "HAPPY" | "SAD" | "BUSY",
        "trade_bonus": 1.0
    }
    `;

    try {
        const messages = [
            { role: "system", content: "你是一个沉浸式RPG的NPC扮演AI。只输出JSON。" },
            ...history.slice(-4),
            { role: "user", content: prompt }
        ];

        const result = await callZhipuAPI(messages, true);
        const data = safeParseJSON(result);
        return data || { text: "...", mood: "NEUTRAL" };
    } catch (e) {
        return { text: "（无言以对）", mood: "NEUTRAL" };
    }
}
