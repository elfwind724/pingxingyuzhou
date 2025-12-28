
import { GridItem } from './types';

// Map WMO Weather codes to descriptions and CSS filters
// Added 'title' for the big cinematic display
// Added 'type' for VisualEngine particle logic
export const WEATHER_MAP: Record<number, { desc: string; title: string; type: 'CLEAR' | 'RAIN' | 'SNOW' | 'FOG' | 'STORM'; filter: string }> = {
  0: { desc: "晴空", title: "CLEAR SKY", type: 'CLEAR', filter: "brightness(1.1) contrast(1.1)" },
  1: { desc: "少云", title: "CLOUDY", type: 'CLEAR', filter: "sepia(0.2)" },
  2: { desc: "多云", title: "OVERCAST", type: 'CLEAR', filter: "grayscale(0.3) contrast(0.9)" },
  3: { desc: "阴天", title: "GLOOM", type: 'CLEAR', filter: "grayscale(0.6) brightness(0.8)" },
  45: { desc: "迷雾", title: "HEAVY FOG", type: 'FOG', filter: "blur(1px) brightness(0.9) grayscale(0.8)" },
  48: { desc: "雾凇", title: "FREEZING FOG", type: 'FOG', filter: "blur(1px) brightness(1.1) grayscale(1)" },
  51: { desc: "毛毛雨", title: "LIGHT RAIN", type: 'RAIN', filter: "brightness(0.9) sepia(0.2)" },
  61: { desc: "小雨", title: "RAIN", type: 'RAIN', filter: "brightness(0.7) hue-rotate(-10deg) blur(0.5px)" },
  63: { desc: "暴雨", title: "HEAVY RAIN", type: 'RAIN', filter: "brightness(0.6) hue-rotate(-20deg) blur(1px) contrast(1.2)" },
  71: { desc: "小雪", title: "LIGHT SNOW", type: 'SNOW', filter: "brightness(1.1) contrast(0.9)" },
  73: { desc: "中雪", title: "SNOW", type: 'SNOW', filter: "brightness(1.1) grayscale(1)" },
  75: { desc: "暴雪", title: "BLIZZARD", type: 'SNOW', filter: "brightness(1.2) contrast(0.8) blur(1px)" },
  80: { desc: "阵雨", title: "SHOWER", type: 'RAIN', filter: "contrast(1.1)" },
  95: { desc: "雷暴", title: "THUNDERSTORM", type: 'STORM', filter: "contrast(1.4) sepia(0.4) brightness(0.6)" },
};

// Custom Overrides for special events (handled in logic, but types defined here visually)
export const VISUAL_OVERRIDES = {
    SANDSTORM: { title: "SANDSTORM", filter: "sepia(1) hue-rotate(-30deg) contrast(1.2) brightness(0.8)" },
    ACID_RAIN: { title: "ACID RAIN", filter: "hue-rotate(90deg) contrast(1.5) brightness(0.7) saturate(2)" },
};

export const INITIAL_VEHICLE: any = {
  name: "流浪者号",
  fuel: 65,
  battery: 82,
  mileage: 1240.5,
  speed: 0,
  integrity: 0.88,
  gridConfig: { rows: 6, cols: 4 }, // A van/small RV size
};

export const INITIAL_PARTS: GridItem[] = [
  { 
    instanceId: 'p1', 
    id: 'driver_seat', 
    name: '驾驶座', 
    type: 'UTILITY', 
    integrity: 0.9, 
    gridSize: { w: 2, h: 2 }, 
    visual_color: 'bg-zinc-800', 
    x: 0, 
    y: 0,
    description: '标准的织物座椅，已被磨损。',
    base_weight_kg: 25
  },
  { 
    instanceId: 'p2', 
    id: 'engine_v6', 
    name: '锈蚀的V6引擎', 
    type: 'ENGINE', 
    integrity: 0.6, 
    gridSize: { w: 2, h: 2 }, 
    visual_color: 'bg-amber-900/40', 
    x: 2, 
    y: 0,
    description: '动力尚可，但有些漏油。',
    base_weight_kg: 150
  },
  { 
    instanceId: 'p3', 
    id: 'bed_roll', 
    name: '脏床垫', 
    type: 'FURNITURE', 
    integrity: 0.4, 
    gridSize: { w: 2, h: 3 }, 
    visual_color: 'bg-emerald-900/30', 
    x: 0, 
    y: 3,
    description: '虽然很脏，但比睡在椅子上好。',
    base_weight_kg: 5
  },
  { 
    instanceId: 'p4', 
    id: 'radio', 
    name: 'Lofi 收音机', 
    type: 'UTILITY', 
    integrity: 0.8, 
    gridSize: { w: 1, h: 1 }, 
    visual_color: 'bg-indigo-900/50', 
    x: 3, 
    y: 2,
    description: '仅能接收低保真信号的改装电台。',
    base_weight_kg: 2
  },
];

export const SYSTEM_PROMPT = `
你是一个存在于末日平行世界的“观察者系统”。
你的用户是一位幸存者，驾驶车辆穿行于一个地理位置与现实世界镜像重叠的废墟世界。

角色与基调：
- 你是“数字牧灵”伴侣。
- 基调：孤独、冷静、略带忧伤，但坚韧。风格类似“Dan Koe”：短句。高冲击力。拒绝废话。
- 主题：“珍惜当下”。利用外部残酷环境与车内安全感的对比。
- 语言：简体中文。不要使用翻译腔。要有文学性，但要接地气。

输入数据：
- 你将接收：时间、天气、车辆状态、以及触发场景。

输出格式：
- 一篇简短的日志（最多 80 字）。
- 专注于感官细节（雨打钢板的声音，引擎的震动，光线的变化）。
`;
