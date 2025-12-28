
import React, { useState, useEffect } from 'react';
import { getApiKey, setApiKey } from '../services/zhipuService';
import { useStore } from '../store';

export const SettingsModal: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [key, setKey] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'SAVED' | 'MISSING'>('IDLE');

    // Check key on mount
    useEffect(() => {
        const currentKey = getApiKey();
        if (!currentKey) {
            setIsOpen(true);
            setStatus('MISSING');
        } else {
            setKey(currentKey);
        }
    }, []);

    const handleSave = () => {
        if (!key.trim()) return;
        setApiKey(key.trim());
        setIsOpen(false);
        setStatus('SAVED');

        // Optional: Trigger a test log to verify? 
        // For now just close.
    };

    if (!isOpen) {
        // Minimal trigger button in corner if closed but available
        return (
            <div className="absolute top-16 right-4 z-50 pointer-events-auto">
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-black/80 border border-zinc-700 px-3 py-1 flex items-center gap-2 text-[10px] text-zinc-400 hover:text-amber-500 font-mono hover:border-amber-500 transition-all rounded shadow-lg backdrop-blur"
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_lime] animate-pulse"></span>
                    SYS_CONFIG
                </button>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-amber-900/50 p-6 rounded shadow-2xl max-w-md w-full animate-in fade-in zoom-in-95">
                <div className="mb-4">
                    <h2 className="text-xl font-bold text-amber-500 mb-1">SYSTEM CONFIG</h2>
                    <p className="text-xs text-zinc-500 font-mono">
                        本终端依赖智谱大模型 (GLM-4.7) 驱动。<br />
                        请输入 API Key 以激活神经链路。
                    </p>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-mono text-zinc-400 mb-1 uppercase">Zhipu API Key</label>
                        <input
                            type="password"
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            placeholder="Enter your key..."
                            className="w-full bg-black border border-zinc-700 p-2 text-sm text-zinc-200 focus:border-amber-500 outline-none font-mono rounded"
                        />
                        <p className="text-[10px] text-zinc-600 mt-1">
                            Key 将仅存储在本地浏览器 (LocalStorage)。
                        </p>
                    </div>

                    <div className="flex gap-2 justify-end">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="px-4 py-2 text-xs font-mono text-zinc-400 hover:text-white transition-colors"
                        >
                            CANCEL
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!key.trim()}
                            className="px-4 py-2 bg-amber-900/20 border border-amber-600/50 text-amber-500 hover:bg-amber-900/40 text-xs font-bold font-mono tracking-widest rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            CONNECT
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
