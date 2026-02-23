import React from 'react';
import { useTranslation } from 'react-i18next';
import { Zap, ChevronRight } from 'lucide-react';

export interface DebateTemplate {
    id: string;
    title: string;
    primer: string;
    persona_ids: string[];
    icon: string;
    category: string;
}

interface TemplateSelectorProps {
    templates: DebateTemplate[];
    onSelect: (template: DebateTemplate) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ templates, onSelect }) => {
    const { t } = useTranslation();

    return (
        <div className="space-y-4 animate-in fade-in duration-500">
            <div className="flex items-center gap-2 mb-2">
                <Zap size={18} className="text-primary" />
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">{t('templates_title')}</h3>
            </div>
            <div className="flex overflow-x-auto gap-4 pb-4 pt-2 px-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent snap-x">
                {templates.map((tpl) => (
                    <button
                        key={tpl.id}
                        onClick={() => onSelect(tpl)}
                        className="group flex-shrink-0 w-[280px] text-left p-5 rounded-3xl border border-white/10 bg-background/40 backdrop-blur-2xl
                                   hover:bg-primary/10 hover:border-primary/30 hover:shadow-[0_8px_32px_0_rgba(0,123,255,0.15)]
                                   active:scale-[0.98] transition-all duration-300 snap-center relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex flex-col h-full relative z-10">
                            <div className="flex items-start justify-between mb-3">
                                <div className="h-10 w-10 rounded-2xl bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                                    {tpl.icon}
                                </div>
                                <span className="text-[10px] uppercase tracking-wider font-bold text-primary/80 bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                                    {tpl.category}
                                </span>
                            </div>
                            <div className="space-y-1.5 flex-1">
                                <h4 className="font-bold text-base tracking-tight group-hover:text-primary transition-colors">{tpl.title}</h4>
                                <p className="text-xs text-muted-foreground/70 line-clamp-2 leading-relaxed">
                                    {tpl.primer}
                                </p>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                                <span className="text-[10px] uppercase font-bold opacity-40">
                                    {tpl.persona_ids.length} personas
                                </span>
                                <ChevronRight size={14} className="opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary" />
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};
