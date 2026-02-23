import React from 'react';
import { cn } from '@/lib/utils';
import { Check, Trash2, PlusCircle } from 'lucide-react';

export interface PersonaTemplate {
    id: string;
    name: string;
    role: string;
    description: string;
    avatar_url: string;
    max_words?: number;
    is_orchestrator?: boolean;
}

interface PersonaSelectorProps {
    templates: PersonaTemplate[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    onDelete?: (id: string, name: string) => void;
    onCreateNew?: () => void;
    onEdit?: (template: PersonaTemplate) => void;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({ templates, selectedIds, onToggle, onDelete, onCreateNew, onEdit }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {onCreateNew && (
                <div
                    onClick={onCreateNew}
                    className="cursor-pointer p-5 rounded-3xl transition-all duration-300 relative border-2 border-dashed border-white/10 bg-background/20 hover:bg-primary/5 hover:border-primary/50 flex flex-col items-center justify-center gap-2 min-h-[120px] group"
                >
                    <div className="h-12 w-12 rounded-full border border-white/10 bg-background/40 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300">
                        <PlusCircle size={24} className="text-primary/70 group-hover:text-primary transition-colors" />
                    </div>
                    <span className="font-bold text-sm text-muted-foreground group-hover:text-primary transition-colors tracking-tight">Créer un Persona</span>
                </div>
            )}
            {templates.map((template) => {
                const isSelected = selectedIds.includes(template.id);
                const isCustom = template.avatar_url?.includes('dicebear') || !template.avatar_url?.includes('pexels');
                return (
                    <div
                        key={template.id}
                        className="relative group"
                    >
                        <div
                            onClick={() => onToggle(template.id)}
                            className={cn(
                                "cursor-pointer p-5 rounded-3xl transition-all duration-300 relative overflow-hidden group/card",
                                "hover:bg-primary/5",
                                isSelected
                                    ? "bg-primary/10 shadow-[0_0_20px_rgba(0,123,255,0.15)] ring-2 ring-primary"
                                    : "bg-background/40 backdrop-blur-2xl border border-white/10 hover:border-primary/30"
                            )}
                        >
                            {isSelected && (
                                <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground animate-in zoom-in duration-300 shadow-lg">
                                    <Check size={14} strokeWidth={3} />
                                </div>
                            )}
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/10 shadow-sm">
                                    <img
                                        src={template.avatar_url}
                                        alt={template.name}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-110"
                                    />
                                    {isSelected && <div className="absolute inset-0 bg-primary/20 mix-blend-overlay" />}
                                </div>
                                <div className="space-y-1.5 pr-6">
                                    <h3 className="font-bold text-base leading-none tracking-tight group-hover/card:text-primary transition-colors">{template.name}</h3>
                                    <p className="text-xs font-bold text-primary/80 uppercase tracking-wider">{template.role}</p>
                                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                        {template.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                        {onDelete && isCustom && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(template.id, template.name);
                                }}
                                className="absolute top-2 right-2 p-1.5 rounded-full bg-destructive/10 text-destructive opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-destructive-foreground z-10"
                                title="Supprimer le persona"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                        {onEdit && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit(template);
                                }}
                                className="absolute top-2 left-2 p-1.5 rounded-full bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-primary-foreground z-10"
                                title="Modifier le persona"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pencil"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                            </button>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

