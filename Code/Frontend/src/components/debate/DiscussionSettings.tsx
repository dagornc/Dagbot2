import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { PersonaSelector } from './PersonaSelector';
import type { PersonaTemplate } from './PersonaSelector';
import { LLMConfigForm } from './LLMConfigForm';
import { OrchestrationModeSelector } from './OrchestrationModeSelector';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ArrowRight, Sparkles, Settings2, PlusCircle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PersonaWorkbench } from './PersonaWorkbench';
import { API_BASE_URL } from '@/config';
import { cn } from '@/lib/utils';

interface DiscussionSettingsProps {
    templates: PersonaTemplate[];
    onStart: (settings: { title: string; primer: string; orchestration_mode: string; selectedPersonas: any[]; orchestratorPersonaId: string | null }) => void;
    onRefreshTemplates: () => void;
}

export const DiscussionSettings: React.FC<DiscussionSettingsProps> = ({ templates, onStart, onRefreshTemplates }) => {
    const { t } = useTranslation();
    const [title, setTitle] = useState('');
    const [primer, setPrimer] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [personaConfigs, setPersonaConfigs] = useState<Record<string, any>>({});
    const [editingPersona, setEditingPersona] = useState<PersonaTemplate | null>(null);
    const [isWorkbenchOpen, setIsWorkbenchOpen] = useState(false);
    const [orchestrationMode, setOrchestrationMode] = useState('DIRECTED');
    const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

    // Separate orchestrator personas from participants
    const participantTemplates = useMemo(
        () => templates.filter(t => !t.is_orchestrator),
        [templates]
    );

    // Default orchestrator persona id (first with is_orchestrator flag, or null)
    const defaultOrchestratorId = useMemo(
        () => templates.find(t => t.is_orchestrator)?.id ?? null,
        [templates]
    );

    const [orchestratorPersonaId, setOrchestratorPersonaId] = useState<string | null>(defaultOrchestratorId);

    // Sync default if templates load async
    React.useEffect(() => {
        if (!orchestratorPersonaId && defaultOrchestratorId) {
            setOrchestratorPersonaId(defaultOrchestratorId);
        }
    }, [defaultOrchestratorId, orchestratorPersonaId]);

    const handleToggle = (id: string) => {
        setSelectedIds(prev => {
            const isSelected = prev.includes(id);
            if (!isSelected && !personaConfigs[id]) {
                setPersonaConfigs(curr => ({
                    ...curr,
                    [id]: { provider: 'OPENROUTER', model_name: 'google/gemini-2.0-flash-001', temperature: 0.7 }
                }));
            }
            return isSelected ? prev.filter(i => i !== id) : [...prev, id];
        });
    };

    const handleDeletePersona = (id: string, name: string) => {
        setPendingDelete({ id, name });
    };

    const confirmDelete = async () => {
        if (!pendingDelete) return;
        try {
            const res = await fetch(`${API_BASE_URL}/personas/saved/${pendingDelete.id}`, { method: 'DELETE' });
            if (res.ok) {
                onRefreshTemplates();
                setSelectedIds(prev => prev.filter(i => i !== pendingDelete.id));
            }
        } catch (error) {
            console.error("Failed to delete persona", error);
        } finally {
            setPendingDelete(null);
        }
    };

    const handleConfigChange = (id: string, config: any) => {
        setPersonaConfigs(prev => ({ ...prev, [id]: config }));
    };

    const handleStart = () => {
        const selectedPersonas = participantTemplates
            .filter(t => selectedIds.includes(t.id))
            .map(t => ({ ...t, llm_config: personaConfigs[t.id] }));

        // Inject orchestrator persona with is_orchestrator flag
        if (orchestratorPersonaId) {
            const orchestratorTemplate = templates.find(t => t.id === orchestratorPersonaId);
            if (orchestratorTemplate) {
                selectedPersonas.push({
                    ...orchestratorTemplate,
                    is_orchestrator: true,
                    llm_config: { provider: 'OPENROUTER', model_name: 'google/gemini-2.0-flash-001', temperature: 0.7 },
                });
            }
        }

        onStart({ title, primer, orchestration_mode: orchestrationMode, selectedPersonas, orchestratorPersonaId });
    };

    const [step, setStep] = useState(1);

    const isStep1Valid = title.trim() && primer.trim();
    const isStep3Valid = selectedIds.length >= 2;

    const renderStepper = () => (
        <div className="flex items-center justify-center mb-8 gap-4 px-4">
            {[1, 2, 3].map((s) => (
                <React.Fragment key={s}>
                    <div className="flex flex-col items-center gap-2">
                        <div
                            className={cn(
                                "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500",
                                step === s ? "bg-primary text-primary-foreground scale-110 shadow-[0_0_15px_rgba(0,123,255,0.4)]" :
                                    step > s ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground border border-white/5"
                            )}
                        >
                            {step > s ? <Check size={18} /> : s}
                        </div>
                        <span className={cn("text-[10px] uppercase font-bold tracking-widest transition-opacity duration-300", step === s ? "opacity-100" : "opacity-40")}>
                            {s === 1 ? t('context') : s === 2 ? t('mode') : t('personas')}
                        </span>
                    </div>
                    {s < 3 && <div className={cn("h-px flex-1 max-w-[50px] transition-colors duration-500", step > s ? "bg-primary" : "bg-white/10")} />}
                </React.Fragment>
            ))}
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {renderStepper()}

            <ConfirmDialog
                open={!!pendingDelete}
                title={t('persona_delete')}
                message={t('persona_delete_confirm', { name: pendingDelete?.name ?? '' })}
                confirmLabel={t('delete')}
                cancelLabel={t('persona_cancel')}
                variant="danger"
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />

            {(isWorkbenchOpen || editingPersona) && (
                <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-lg">
                        <PersonaWorkbench
                            initialPersona={editingPersona || undefined}
                            onSave={() => {
                                onRefreshTemplates();
                                setEditingPersona(null);
                                setIsWorkbenchOpen(false);
                            }}
                            onClose={() => {
                                setEditingPersona(null);
                                setIsWorkbenchOpen(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {step === 1 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold tracking-tight">{t('setup_title')}</h2>
                        <div className="grid gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest opacity-60 px-2">
                                    {t('debate_title_label')}
                                </label>
                                <input
                                    type="text"
                                    placeholder={t('debate_title_placeholder')}
                                    className="flex h-14 w-full rounded-2xl border border-white/10 bg-background/40 backdrop-blur-2xl px-6 py-2 text-base ring-offset-background placeholder:text-muted-foreground/40 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary focus-visible:bg-primary/5 transition-all duration-300 shadow-lg"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest opacity-60 px-2">{t('primer_label')}</label>
                                <textarea
                                    placeholder={t('primer_placeholder')}
                                    className="flex min-h-[160px] w-full rounded-3xl border border-white/10 bg-background/40 backdrop-blur-2xl px-6 py-5 text-base ring-offset-background placeholder:text-muted-foreground/40 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary focus-visible:bg-primary/5 transition-all duration-300 resize-none shadow-lg"
                                    value={primer}
                                    onChange={(e) => setPrimer(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button
                            onClick={() => setStep(2)}
                            disabled={!isStep1Valid}
                            className="h-12 px-8 rounded-full font-bold gap-2"
                        >
                            {t('next')} <ArrowRight size={18} />
                        </Button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                    <OrchestrationModeSelector
                        value={orchestrationMode}
                        onChange={setOrchestrationMode}
                    />
                    <div className="flex justify-between pt-4">
                        <Button variant="ghost" onClick={() => setStep(1)} className="h-12 px-8 rounded-full font-bold">
                            {t('back')}
                        </Button>
                        <Button onClick={() => setStep(3)} className="h-12 px-8 rounded-full font-bold gap-2">
                            {t('next')} <ArrowRight size={18} />
                        </Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold tracking-tight">{t('choose_personas')}</h2>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsWorkbenchOpen(true)}
                                    className="h-8 w-8 rounded-full bg-primary/5 hover:bg-primary/20 text-primary transition-all"
                                >
                                    <PlusCircle size={20} />
                                </Button>
                            </div>
                            <span className="text-sm text-muted-foreground">{t('selected_count', { count: selectedIds.length })}</span>
                        </div>
                        <PersonaSelector
                            templates={participantTemplates}
                            selectedIds={selectedIds}
                            onToggle={handleToggle}
                            onDelete={handleDeletePersona}
                            onCreateNew={() => setIsWorkbenchOpen(true)}
                            onEdit={(p) => setEditingPersona(p)}
                        />
                    </div>

                    {selectedIds.length > 0 && (
                        <div className="space-y-4 animate-in fade-in duration-500">
                            <h2 className="text-xl font-bold tracking-tight inline-flex items-center gap-2 opacity-80">
                                <Settings2 size={20} className="text-primary/60" />
                                {t('llm_config')}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {participantTemplates.filter(t => selectedIds.includes(t.id)).map(p => (
                                    <div key={p.id} className="space-y-4 p-5 glass-card !rounded-2xl border-primary/5">
                                        <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                                            <img src={p.avatar_url} className="h-8 w-8 rounded-full border border-white/20 shadow-md object-cover" alt="" />
                                            <span className="text-sm font-bold uppercase tracking-widest text-primary/80">{p.name}</span>
                                        </div>
                                        <LLMConfigForm
                                            config={personaConfigs[p.id]}
                                            onChange={(cfg) => handleConfigChange(p.id, cfg)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between pt-8">
                        <Button variant="ghost" onClick={() => setStep(2)} className="h-12 px-8 rounded-full font-bold">
                            {t('back')}
                        </Button>
                        <button
                            onClick={handleStart}
                            disabled={!isStep3Valid}
                            className="relative group overflow-hidden flex items-center justify-center gap-3 h-14 px-12 rounded-full bg-primary text-primary-foreground font-black tracking-widest uppercase shadow-[0_0_30px_-5px_rgba(0,123,255,0.4)] hover:shadow-[0_0_50px_-5px_rgba(0,123,255,0.6)] hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                            <Sparkles size={20} className="relative z-10" />
                            <span className="text-base relative z-10">{t('launch_arena')}</span>
                            <ArrowRight size={20} className="relative z-10 ml-1 group-hover:translate-x-2 transition-transform duration-300" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
