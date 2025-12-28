import React, { useMemo, useState, useCallback } from 'react';
import { useStore } from '../store';
import { GridItem, VehicleState, LogEntry, PlayerState, InventoryItem } from '../types';
import { CHASSIS_REGISTRY } from '../data/registry';
import {
    DndContext,
    useDraggable,
    DragEndEvent,
    DragStartEvent,
    DragMoveEvent,
    DragOverlay,
    useSensor,
    useSensors,
    MouseSensor,
    TouchSensor,
    PointerSensor
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { audioEngine } from '../services/audioService';
import { MachineInterface } from './MachineInterface';

const CELL_SIZE = 50;
const GAP = 4;
const STRIDE = CELL_SIZE + GAP;

// --- VISUAL HELPERS ---
const getIconForPart = (id: string, type: string): string => {
    if (id.includes('engine')) return '⚙️';
    if (id.includes('seat')) return '💺';
    if (id.includes('bed')) return '🛌';
    if (id.includes('rug')) return '';
    if (id.includes('plant')) return '🌿';
    if (id.includes('lamp') || id.includes('light')) return '💡';
    if (id.includes('radio')) return '📻';
    if (id.includes('fridge')) return '❄️';
    if (id.includes('bookshelf')) return '📚';
    if (id.includes('armchair') || id.includes('sofa')) return '🛋️';
    if (id.includes('table')) return '🔲';
    if (id.includes('workbench')) return '🔧';
    if (id.includes('furnace')) return '🔥';
    if (id.includes('purifier')) return '💧';
    if (type === 'STORAGE') return '📦';
    if (type === 'CONSUMABLE') return '🥫';
    return '▪️';
};

const getVisualStyle = (part: GridItem): React.CSSProperties => {
    const style: React.CSSProperties = {};
    if (part.id.includes('rug')) {
        style.backgroundImage = 'radial-gradient(circle, rgba(120, 50, 50, 0.8) 20%, transparent 20%), radial-gradient(circle, rgba(120, 50, 50, 0.8) 20%, transparent 20%)';
        style.backgroundSize = '10px 10px';
        style.backgroundColor = 'rgba(80, 20, 20, 0.4)';
        style.backgroundPosition = '0 0, 5px 5px';
        style.border = '1px dashed rgba(150, 50, 50, 0.5)';
    }
    else if (part.id.includes('bookshelf')) {
        style.background = 'linear-gradient(90deg, #451a03 10%, #78350f 15%, #451a03 20%, #451a03 80%, #78350f 85%, #451a03 90%)';
        style.border = '2px solid #3f1d08';
    }
    else if (part.id.includes('bed')) {
        style.background = 'repeating-linear-gradient(45deg, rgba(255,255,255,0.05), rgba(255,255,255,0.05) 10px, transparent 10px, transparent 20px)';
        style.backgroundColor = part.visual_color.includes('indigo') ? 'rgba(49, 46, 129, 0.4)' : 'rgba(20, 20, 20, 0.4)';
    }
    return style;
};

// Phase 5: Grip Handle Component (六点抓取指示器)
const GripHandle: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
    <div className={`grip - handle absolute top - 1 right - 1 w - 4 h - 4 ${isActive ? 'opacity-100' : ''} `}>
        {[...Array(6)].map((_, i) => (
            <div key={i} className="grip-dot" />
        ))}
    </div>
);

interface DraggablePartProps {
    part: GridItem;
    isOverlay?: boolean;
    isSelected?: boolean;
    isEditMode: boolean;
    onClick?: () => void;
}

const DraggablePart: React.FC<DraggablePartProps> = ({
    part,
    isOverlay,
    isSelected,
    isEditMode,
    onClick
}) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: part.instanceId,
        disabled: !isEditMode, // Phase 5: Only draggable in edit mode
        data: {
            x: part.x,
            y: part.y,
            w: part.gridSize.w,
            h: part.gridSize.h,
            weight: part.base_weight_kg || 1 // Pass weight for haptic scaling
        }
    });

    const icon = getIconForPart(part.id, part.type);
    const visualStyle = getVisualStyle(part);
    const weight = part.base_weight_kg || 1;

    const style: React.CSSProperties = {
        position: 'absolute',
        left: part.x * STRIDE,
        top: part.y * STRIDE,
        width: part.gridSize.w * STRIDE - GAP,
        height: part.gridSize.h * STRIDE - GAP,
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 50 : (isSelected ? 30 : (part.id.includes('rug') ? 5 : 10)),
        opacity: isDragging ? 0 : 1,
        cursor: isEditMode ? 'grab' : 'pointer',
        touchAction: 'none', // Phase 5: Critical for mobile
        ...visualStyle
    };

    if (isOverlay) {
        style.transform = undefined;
        style.opacity = 1;
        style.zIndex = 999;
        style.left = 0;
        style.top = 0;
        style.cursor = 'grabbing';
        // Phase 5: Enhanced lifted visual effect
        style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.6), 0 6px 10px rgba(0, 0, 0, 0.4)';
        style.transform = 'scale(1.08)';
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...(isEditMode ? listeners : {})}
            {...(isEditMode ? attributes : {})}
            onClick={onClick}
            className={`
draggable - item
        ${part.visual_color}
border
text - xs flex flex - col items - center justify - center text - center p - 1
text - zinc - 300 transition - transform select - none group rounded - sm shadow - sm
        ${isSelected ? 'ring-2 ring-amber-400 z-40' : ''}
        ${!part.id.includes('rug') ? 'shadow-md' : ''}
        ${isOverlay ? 'touch-lifted' : ''}
`}
        >
            {/* Phase 5: Grip Handle - only visible in edit mode */}
            {isEditMode && !isOverlay && <GripHandle isActive={isDragging} />}

            <span className="text-2xl drop-shadow-md filter">{icon}</span>
            {part.gridSize.w > 1 && part.gridSize.h > 1 && (
                <span className="text-[10px] font-bold font-mono opacity-80 truncate w-full px-1 mt-1 bg-black/40 rounded">
                    {part.name}
                </span>
            )}

            {/* Weight indicator for heavy items in edit mode */}
            {isEditMode && weight > 5 && (
                <div className="absolute bottom-1 left-1 text-[8px] font-mono text-amber-400/60">
                    {weight.toFixed(0)}kg
                </div>
            )}

            {!isOverlay && !isSelected && (
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            )}
        </div>
    );
};

// Phase 5: Ghost Placeholder Component (原位幽灵占位符)
const GhostPlaceholder: React.FC<{ part: GridItem }> = ({ part }) => {
    const style: React.CSSProperties = {
        position: 'absolute',
        left: part.x * STRIDE,
        top: part.y * STRIDE,
        width: part.gridSize.w * STRIDE - GAP,
        height: part.gridSize.h * STRIDE - GAP,
    };

    return (
        <div style={style} className="touch-ghost rounded-sm" />
    );
};

export const GridSystem: React.FC = () => {
    const { vehicle, movePart, inventory, useItem, uninstallPart, setViewMode, isGridEditMode, toggleGridEditMode } = useStore();
    const chassis = CHASSIS_REGISTRY[vehicle.chassis_ref];

    // Phase 5: Enhanced touch sensor with better activation constraints
    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: { distance: 8 }
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 150,        // Longer delay to distinguish from scroll
                tolerance: 8       // Pixels of movement allowed during delay
            }
        }),
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }
        })
    );

    const [activeId, setActiveId] = useState<string | null>(null);
    const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
    const [lastSnapPosition, setLastSnapPosition] = useState<{ x: number, y: number } | null>(null);
    const [editingMachineId, setEditingMachineId] = useState<string | null>(null);

    if (!chassis) return <div className="text-red-500">Error: Chassis Data Missing</div>;

    const { grid_config } = chassis;
    const { interior } = vehicle;

    const containerWidth = grid_config.cols * STRIDE - GAP;
    const containerHeight = grid_config.rows * STRIDE - GAP;

    // Phase 5: Enhanced drag start with weight-aware haptics
    const handleDragStart = useCallback((event: DragStartEvent) => {
        setActiveId(event.active.id as string);
        const weight = (event.active.data.current as any)?.weight || 1;

        // Trigger weight-aware haptic
        hapticEngine.triggerDragStart(weight);
    }, []);

    // Phase 5: Snap feedback during drag
    const handleDragMove = useCallback((event: DragMoveEvent) => {
        const { delta } = event;
        const currentX = Math.round(delta.x / STRIDE);
        const currentY = Math.round(delta.y / STRIDE);

        // Check if snapped to a new grid position
        if (lastSnapPosition === null ||
            currentX !== lastSnapPosition.x ||
            currentY !== lastSnapPosition.y) {
            setLastSnapPosition({ x: currentX, y: currentY });
            // Subtle snap feedback
            hapticEngine.triggerSnap();
            audioEngine.playSnapSound();
        }
    }, [lastSnapPosition]);

    // Phase 5: Enhanced drag end with weight-aware placement feedback
    const handleDragEnd = useCallback((event: DragEndEvent) => {
        setActiveId(null);
        setLastSnapPosition(null);
        const { active, delta } = event;

        if (!active.data.current) return;

        const initialX = (active.data.current as any).x;
        const initialY = (active.data.current as any).y;
        const weight = (active.data.current as any).weight || 1;

        const deltaGridX = Math.round(delta.x / STRIDE);
        const deltaGridY = Math.round(delta.y / STRIDE);

        const newX = initialX + deltaGridX;
        const newY = initialY + deltaGridY;

        let success = false;
        if (newX !== initialX || newY !== initialY) {
            success = movePart(active.id as string, newX, newY);
        } else {
            // Dropped in same place - still counts as success
            success = true;
        }

        // Phase 5: Weight-aware placement feedback
        if (success) {
            hapticEngine.triggerPlace(weight, true);
            audioEngine.playPlaceSound(weight);
        } else {
            hapticEngine.triggerPlace(weight, false);
            audioEngine.playRejectSound();
        }
    }, [movePart]);

    const activePart = activeId ? interior.find(p => p.instanceId === activeId) : null;
    const selectedPart = selectedPartId ? interior.find(p => p.instanceId === selectedPartId) : null;

    if (selectedPartId && !selectedPart) {
        setSelectedPartId(null);
    }

    const floorStyle: React.CSSProperties = {
        width: containerWidth + GAP * 2 + 8,
        height: containerHeight + GAP * 2 + 8,
        padding: 4,
        backgroundColor: '#271c19',
        backgroundImage: `
repeating - linear - gradient(90deg,
    transparent 0,
    transparent ${STRIDE - 2}px,
    rgba(0, 0, 0, 0.5) ${STRIDE - 1}px,
    rgba(0, 0, 0, 0.5) ${STRIDE}px
),
    repeating - linear - gradient(0deg,
        transparent 0,
        transparent ${STRIDE - 2}px,
        rgba(0, 0, 0, 0.2) ${STRIDE - 1}px,
        rgba(0, 0, 0, 0.2) ${STRIDE}px
    )
        `
    };

    return (
        <div className="flex flex-col md:flex-row gap-6 w-full h-full max-w-6xl relative items-center md:items-start pt-10 md:pt-4">

            {/* BACK BUTTON & EDIT MODE TOGGLE */}
            <div className="absolute top-0 left-0 z-50 flex gap-2">
                <button
                    onClick={() => setViewMode('DASHBOARD')}
                    className="flex items-center gap-2 text-zinc-500 hover:text-amber-500 transition-colors bg-black/80 px-3 py-1 rounded border border-zinc-800 backdrop-blur"
                >
                    <span className="text-lg">«</span>
                    <span className="text-xs font-bold font-mono tracking-widest">CLOSE</span>
                </button>

                {/* Phase 5: Edit Mode Toggle Button */}
                <button
                    onClick={() => {
                        toggleGridEditMode();
                        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                    }}
                    className={`edit - mode - btn flex items - center gap - 2 px - 3 py - 1 rounded border backdrop - blur transition - all ${isGridEditMode
                            ? 'bg-amber-900/80 border-amber-500 text-amber-100 active'
                            : 'bg-black/80 border-zinc-800 text-zinc-500 hover:text-amber-500'
                        } `}
                >
                    <span className="text-lg">{isGridEditMode ? '🔓' : '🔒'}</span>
                    <span className="text-xs font-bold font-mono tracking-widest">
                        {isGridEditMode ? 'EDITING' : 'LOCKED'}
                    </span>
                </button>
            </div>

            {/* CAR INTERIOR */}
            <div
                className="relative p-2 md:p-6 bg-[#1a1512] border-4 border-zinc-800 rounded-lg shadow-2xl select-none flex-shrink-0 flex flex-col items-center"
                onClick={() => setSelectedPartId(null)}
            >
                <div className="absolute top-0 left-0 right-0 h-4 bg-zinc-800 flex justify-center items-center">
                    <div className="w-1/3 h-2 bg-black/50 rounded-full" />
                </div>

                <div className="mb-2 text-xs md:text-sm text-amber-600/50 uppercase tracking-[0.2em] text-center font-bold mt-2">
                    <span>HABITATION MODULE</span>
                    {isGridEditMode && (
                        <span className="ml-2 text-amber-400 animate-pulse">• EDIT MODE</span>
                    )}
                </div>

                <div className="overflow-auto max-w-[90vw] touch-pan-x flex justify-center border border-zinc-800/50 rounded p-1 bg-black/20">
                    <DndContext
                        sensors={sensors}
                        onDragStart={handleDragStart}
                        onDragMove={handleDragMove}
                        onDragEnd={handleDragEnd}
                    >
                        <div
                            className="relative border-4 border-zinc-700/50 rounded transition-all shadow-inner overflow-hidden flex-shrink-0"
                            style={{ ...floorStyle, transform: 'scale(0.9)', transformOrigin: 'top center' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Warm Light Overlay */}
                            <div className="absolute inset-0 pointer-events-none bg-amber-500/5 mix-blend-overlay" />

                            <div className="relative w-full h-full">
                                {/* Phase 5: Ghost placeholder for active drag */}
                                {activePart && <GhostPlaceholder part={activePart} />}

                                {interior.map(part => (
                                    <DraggablePart
                                        key={part.instanceId}
                                        part={part}
                                        isEditMode={isGridEditMode}
                                        isSelected={selectedPartId === part.instanceId}
                                        onClick={() => {
                                            setSelectedPartId(part.instanceId);
                                            hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
                            {activePart ? <DraggablePart part={activePart} isOverlay isEditMode={true} /> : null}
                        </DragOverlay>
                    </DndContext>
                </div>

                {/* PART INSPECTOR PANEL */}
                {selectedPart && (
                    <div
                        className="absolute -bottom-24 left-2 right-2 bg-zinc-900/95 border-2 border-amber-600/50 p-4 shadow-2xl z-50 animate-in slide-in-from-bottom-2 flex justify-between items-center gap-4 rounded-md backdrop-blur"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="text-3xl">{getIconForPart(selectedPart.id, selectedPart.type)}</span>
                                <div>
                                    <span className="text-base font-bold text-amber-500 truncate block">{selectedPart.name}</span>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 border border-zinc-700">{selectedPart.type}</span>
                                        {selectedPart.base_weight_kg && (
                                            <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-amber-400/80 border border-zinc-700">
                                                {selectedPart.base_weight_kg}kg
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="text-xs text-zinc-400 truncate pl-1">{selectedPart.description}</div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                            {/* Machine Control Button */}
                            {selectedPart.machine && (
                                <button
                                    onClick={() => setEditingMachineId(selectedPart.instanceId)}
                                    className="bg-green-900/20 hover:bg-green-900/40 text-green-500 border border-green-900/50 px-3 py-3 text-xs font-bold font-mono tracking-widest active:scale-95 transition-all rounded"
                                >
                                    操作设备
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    uninstallPart(selectedPart.instanceId);
                                    setSelectedPartId(null);
                                    hapticEngine.trigger(HAPTIC_PATTERNS.SUCCESS);
                                }}
                                className="bg-red-900/20 hover:bg-red-900/40 text-red-500 border border-red-900/50 px-4 py-3 text-xs font-bold font-mono tracking-widest active:scale-95 transition-all rounded"
                            >
                                卸载
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* INVENTORY / BACKPACK (Mobile Optimized) */}
            <div className="flex-1 bg-zinc-900/80 border-t-2 md:border-2 border-zinc-700/50 flex flex-col overflow-hidden w-full md:rounded-lg backdrop-blur-sm shadow-xl min-h-[300px]">
                <div className="p-3 bg-black/60 text-xs font-bold text-zinc-500 uppercase tracking-widest flex justify-between border-b border-zinc-800">
                    <span>📦 物品仓库 (STORAGE)</span>
                    <span>{inventory.length} ITEMS</span>
                </div>

                {/* Phase 5: scrollable-y class enables vertical scrolling */}
                <div className="flex-1 overflow-y-auto space-y-2 scrollable-y p-2 pb-20">
                    {inventory.length === 0 && (
                        <div className="text-zinc-600 text-sm font-mono text-center mt-10 opacity-50">
                            仓库空空如也。<br />
                            <span className="text-xs">去制造台或者外面找点东西吧。</span>
                        </div>
                    )}
                    {inventory.map((item) => {
                        const isInstallable = ['FURNITURE', 'STORAGE', 'UTILITY', 'ENGINE', 'TOOL'].includes(item.type);
                        const icon = getIconForPart(item.id, item.type);

                        return (
                            <button
                                key={item.instanceId}
                                onClick={() => {
                                    useItem(item.instanceId);
                                    hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                                }}
                                className="w-full bg-black/40 border border-zinc-800 hover:border-amber-600/50 hover:bg-zinc-800 p-2 flex gap-3 text-left group transition-all active:scale-95 rounded relative overflow-hidden"
                            >
                                <div className={`w - 10 h - 10 ${item.visual_color} rounded - sm flex - shrink - 0 border border - white / 5 flex items - center justify - center text - xl shadow - inner`}>
                                    {icon}
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    <div className="flex justify-between">
                                        <span className="text-sm font-bold text-zinc-300 group-hover:text-amber-500 truncate">{item.name}</span>
                                        {item.quantity > 1 && <span className="text-xs font-mono text-zinc-500">x{item.quantity}</span>}
                                    </div>
                                    <div className="text-[10px] text-zinc-500 truncate">{item.description || '未知物品'}</div>
                                </div>
                                <div className={`absolute right - 2 top - 1 / 2 - translate - y - 1 / 2 text - [9px] font - bold font - mono px - 2 py - 1 rounded border opacity - 50 group - hover: opacity - 100 uppercase
                                ${isInstallable ? 'text-amber-600 border-amber-900 bg-amber-900/10' : 'text-green-600 border-green-900 bg-green-900/10'}
`}>
                                    {isInstallable ? 'DEPLOY' : 'USE'}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Machine Interface Modal */}
            {editingMachineId && (() => {
                const item = interior.find(i => i.instanceId === editingMachineId);
                if (!item) {
                    setEditingMachineId(null);
                    return null;
                }
                return <MachineInterface item={item} onClose={() => setEditingMachineId(null)} />;
            })()}

        </div>
    );
};
