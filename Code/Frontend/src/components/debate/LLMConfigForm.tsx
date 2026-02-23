import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '../ui/checkbox';
import { API_BASE_URL } from '@/config';

interface Model {
    id: string;
    name: string;
    is_free: boolean;
    context_length: number;
}

interface LLMConfig {
    provider: string;
    model_name: string;
    base_url?: string;
    temperature: number;
}

interface LLMConfigFormProps {
    config: LLMConfig;
    onChange: (config: LLMConfig) => void;
}

const PROVIDERS = [
    { id: 'OPENROUTER', name: 'OpenRouter' },
    { id: 'OPENAI', name: 'OpenAI' },
    { id: 'NVIDIA', name: 'Nvidia' },
    { id: 'OLLAMA', name: 'Ollama (Local)' },
    { id: 'VLLM', name: 'vLLM (Local)' }
];

export const LLMConfigForm: React.FC<LLMConfigFormProps> = ({ config, onChange }) => {
    const { t } = useTranslation();
    const [availableModels, setAvailableModels] = useState<Model[]>([]);
    const [freeOnly, setFreeOnly] = useState(false);
    const [isAuto, setIsAuto] = useState(config.model_name === 'openrouter/auto');
    const [openaiReasoning, setOpenaiReasoning] = useState(false);
    const [openaiEconomy, setOpenaiEconomy] = useState(false);
    const [nvidiaLlama, setNvidiaLlama] = useState(false);
    const [nvidiaNemotron, setNvidiaNemotron] = useState(false);
    const [ollamaLlama, setOllamaLlama] = useState(false);
    const [ollamaMistral, setOllamaMistral] = useState(false);
    const [vllmHighPerf, setVllmHighPerf] = useState(false);
    const [vllmLowLat, setVllmLowLat] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchModels = async () => {
            setLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/models`);
                if (response.ok) {
                    const data = await response.json();
                    setAvailableModels(data);
                }
            } catch (error) {
                console.error("Failed to fetch models:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchModels();
    }, []);

    const filteredModels = availableModels.filter(m => {
        if (config.provider === 'OPENAI') {
            if (!m.id.startsWith('openai/')) return false;
            if (openaiReasoning && !m.id.includes('o1-') && !m.id.includes('o3-')) return false;
            if (openaiEconomy && !m.id.includes('mini') && !m.id.includes('turbo')) return false;
            return true;
        }
        if (config.provider === 'NVIDIA') {
            if (!m.id.startsWith('z-ai/') && !m.id.startsWith('meta-llama/') && !m.id.startsWith('meta/') && !m.id.startsWith('nvidia/')) return false;
            if (nvidiaLlama && !m.id.toLowerCase().includes('llama')) return false;
            if (nvidiaNemotron && !m.id.toLowerCase().includes('nemotron')) return false;
            return true;
        }
        if (config.provider === 'OLLAMA') {
            if (!m.id.startsWith('ollama/')) return false;
            if (ollamaLlama && !m.id.toLowerCase().includes('llama')) return false;
            if (ollamaMistral && !m.id.toLowerCase().includes('mistral')) return false;
            return true;
        }
        if (config.provider === 'VLLM') {
            if (!m.id.startsWith('vllm/')) return false;
            return true;
        }
        if (config.provider === 'OPENROUTER') {
            if (freeOnly && !m.is_free) return false;
            return true;
        }
        return true;
    });

    const handleAutoChange = (checked: boolean) => {
        setIsAuto(checked);
        if (checked) {
            onChange({ ...config, model_name: 'openrouter/auto', provider: 'OPENROUTER' });
        } else {
            // Revert to a default if unchecking auto
            onChange({ ...config, model_name: 'google/gemini-2.0-flash-001' });
        }
    };

    return (
        <div className="p-4 glass-card bg-muted/10 space-y-4 animate-in fade-in duration-300 border-white/5">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t('provider')}</label>
                    <select
                        value={config.provider}
                        disabled={isAuto}
                        onChange={(e) => {
                            const newProvider = e.target.value;
                            // Clear base_url if switching away from local providers
                            let newBaseUrl = config.base_url;
                            if (newProvider !== 'OLLAMA' && newProvider !== 'VLLM') {
                                newBaseUrl = undefined;
                            } else if (newProvider === 'OLLAMA' && !newBaseUrl) {
                                newBaseUrl = "http://127.0.0.1:11434/v1";
                            } else if (newProvider === 'VLLM' && !newBaseUrl) {
                                newBaseUrl = "http://127.0.0.1:8000/v1";
                            }
                            onChange({ ...config, provider: newProvider, base_url: newBaseUrl });
                        }}
                        className="w-full bg-background/40 backdrop-blur-2xl border border-white/10 rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none disabled:opacity-50 transition-all duration-300"
                    >
                        {PROVIDERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>

                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t('model')}</label>
                    <select
                        value={config.model_name}
                        disabled={isAuto || loading}
                        onChange={(e) => onChange({ ...config, model_name: e.target.value })}
                        className="w-full bg-background/40 backdrop-blur-2xl border border-white/10 rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none disabled:opacity-50 transition-all duration-300"
                    >
                        {isAuto ? (
                            <option value="openrouter/auto">{t('auto_selection')}</option>
                        ) : (
                            filteredModels.map(m => (
                                <option key={m.id} value={m.id}>
                                    {m.name} {m.is_free ? '(Free)' : ''}
                                </option>
                            ))
                        )}
                    </select>
                </div>
            </div>

            {(config.provider === 'OLLAMA' || config.provider === 'VLLM') && (
                <div className="space-y-1.5 animate-in fade-in duration-300">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t('base_url_label')}</label>
                    <input
                        type="text"
                        placeholder={t('base_url_placeholder')}
                        value={config.base_url || ''}
                        onChange={(e) => onChange({ ...config, base_url: e.target.value })}
                        className="w-full bg-background/40 backdrop-blur-2xl border border-white/10 rounded-full px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all duration-300 font-mono text-xs"
                    />
                </div>
            )}

            <div className="flex gap-6 items-center pt-2">
                {config.provider === 'OPENROUTER' && (
                    <>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="free-models"
                                checked={freeOnly}
                                onCheckedChange={(checked) => setFreeOnly(!!checked)}
                                disabled={isAuto}
                            />
                            <label htmlFor="free-models" className="text-xs font-medium cursor-pointer">
                                {t('free_models')}
                            </label>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="auto-model"
                                checked={isAuto}
                                onCheckedChange={(checked) => handleAutoChange(!!checked)}
                            />
                            <label htmlFor="auto-model" className="text-xs font-medium cursor-pointer">
                                {t('auto_model')}
                            </label>
                        </div>
                    </>
                )}

                {config.provider === 'OPENAI' && (
                    <>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="openai-reasoning"
                                checked={openaiReasoning}
                                onCheckedChange={(checked) => setOpenaiReasoning(!!checked)}
                            />
                            <label htmlFor="openai-reasoning" className="text-xs font-medium cursor-pointer">
                                {t('openai_reasoning')}
                            </label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="openai-economy"
                                checked={openaiEconomy}
                                onCheckedChange={(checked) => setOpenaiEconomy(!!checked)}
                            />
                            <label htmlFor="openai-economy" className="text-xs font-medium cursor-pointer">
                                {t('openai_economy')}
                            </label>
                        </div>
                    </>
                )}

                {config.provider === 'NVIDIA' && (
                    <>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="nvidia-llama"
                                checked={nvidiaLlama}
                                onCheckedChange={(checked) => setNvidiaLlama(!!checked)}
                            />
                            <label htmlFor="nvidia-llama" className="text-xs font-medium cursor-pointer">
                                {t('nvidia_llama')}
                            </label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="nvidia-nemotron"
                                checked={nvidiaNemotron}
                                onCheckedChange={(checked) => setNvidiaNemotron(!!checked)}
                            />
                            <label htmlFor="nvidia-nemotron" className="text-xs font-medium cursor-pointer">
                                {t('nvidia_nemotron')}
                            </label>
                        </div>
                    </>
                )}

                {config.provider === 'OLLAMA' && (
                    <>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="ollama-llama"
                                checked={ollamaLlama}
                                onCheckedChange={(checked) => setOllamaLlama(!!checked)}
                            />
                            <label htmlFor="ollama-llama" className="text-xs font-medium cursor-pointer">
                                {t('ollama_llama')}
                            </label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="ollama-mistral"
                                checked={ollamaMistral}
                                onCheckedChange={(checked) => setOllamaMistral(!!checked)}
                            />
                            <label htmlFor="ollama-mistral" className="text-xs font-medium cursor-pointer">
                                {t('ollama_mistral')}
                            </label>
                        </div>
                    </>
                )}

                {config.provider === 'VLLM' && (
                    <>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="vllm-highperf"
                                checked={vllmHighPerf}
                                onCheckedChange={(checked) => setVllmHighPerf(!!checked)}
                            />
                            <label htmlFor="vllm-highperf" className="text-xs font-medium cursor-pointer">
                                {t('vllm_high_performance')}
                            </label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="vllm-lowlat"
                                checked={vllmLowLat}
                                onCheckedChange={(checked) => setVllmLowLat(!!checked)}
                            />
                            <label htmlFor="vllm-lowlat" className="text-xs font-medium cursor-pointer">
                                {t('vllm_low_latency')}
                            </label>
                        </div>
                    </>
                )}
            </div>

            <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t('temperature')} ({config.temperature})</label>
                </div>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={config.temperature}
                    onChange={(e) => onChange({ ...config, temperature: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
                />
            </div>
        </div>
    );
};
