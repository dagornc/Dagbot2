import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useAutoScroll } from '@/hooks/useAutoScroll';

interface Message {
    role: string;
    persona_id?: string | null;
    content: string;
    timestamp: string;
    _streamId?: string;
}

interface Persona {
    id: string;
    name: string;
    role: string;
    avatar_url: string;
}

import { Download, Sparkles } from 'lucide-react';

interface ArenaLayoutProps {
    messages: Message[];
    personas: Persona[];
    isThinking?: boolean;
    onExport?: () => void;
}

export const ArenaLayout: React.FC<ArenaLayoutProps> = ({ messages, personas, isThinking, onExport }) => {
    const { t } = useTranslation();
    const scrollRef = useAutoScroll<HTMLDivElement>([messages.length, messages[messages.length - 1]?.content]);

    /** Fallback to initials if image fails */
    const AvatarImg: React.FC<{ src: string; name: string; className?: string }> = ({ src, name, className }) => {
        const [failed, setFailed] = useState(false);
        if (failed || !src) {
            return (
                <div className={cn('flex items-center justify-center bg-primary/20 text-primary font-bold text-xs', className)}>
                    {name.slice(0, 2).toUpperCase()}
                </div>
            );
        }
        return <img src={src} alt={name} title={name} className={className} onError={() => setFailed(true)} />;
    };
    return (
        <div className="flex flex-col h-[75vh] glass-card shadow-[0_15px_50px_-10px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-500 relative ring-1 ring-white/5">
            {/* Top Bar */}
            <div className="p-4 border-b border-white/5 bg-background/40 backdrop-blur-2xl flex items-center justify-between relative z-10">
                <div className="flex items-center gap-6">
                    <div className="flex -space-x-4 overflow-hidden py-1 px-2 hover:-space-x-2 transition-all duration-300">
                        {personas.map((p) => (
                            <div key={p.id} className="relative group/avatar">
                                <AvatarImg
                                    className="inline-block h-10 w-10 rounded-full ring-2 ring-background grayscale hover:grayscale-0 transition-all duration-300 cursor-pointer object-cover shadow-sm"
                                    src={p.avatar_url}
                                    name={p.name}
                                />
                                <div className="absolute inset-0 bg-primary/20 rounded-full mix-blend-overlay opacity-0 group-hover/avatar:opacity-100 transition-opacity" />
                            </div>
                        ))}
                    </div>
                    {onExport && (
                        <button
                            onClick={onExport}
                            className="p-1 px-3 rounded-full bg-primary/10 hover:bg-primary/20 text-primary transition-colors flex items-center gap-2 shadow-sm border border-primary/20"
                            title={t('export_md')}
                        >
                            <Download size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">{t('export')}</span>
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-tighter opacity-70">{t('simulation_active')}</span>
                </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-primary/10 scrollbar-track-transparent">
                {messages.map((msg, idx) => {
                    if (!msg.content && !msg.persona_id && msg.role === 'assistant') {
                        return null; // Hide the empty placeholder bubble until the first token is received
                    }
                    const persona = personas.find(p => p.id === msg.persona_id);
                    const isUser = msg.role === 'user';

                    return (
                        <div
                            key={idx}
                            className={cn(
                                "flex gap-4 animate-in slide-in-from-bottom-2 duration-300",
                                isUser ? "flex-row-reverse" : "flex-row"
                            )}
                        >
                            {!isUser && persona && (
                                <AvatarImg src={persona.avatar_url} name={persona.name} className="h-10 w-10 rounded-full border border-white/10 shadow-lg self-end mb-1" />
                            )}
                            <div
                                className={cn(
                                    "max-w-[80%] px-5 py-3.5 text-sm leading-relaxed transition-all relative group/bubble",
                                    isUser
                                        ? "bg-primary/20 text-foreground border border-primary/30 rounded-[24px] rounded-tr-[4px] backdrop-blur-md shadow-[0_8px_32px_0_rgba(0,123,255,0.1)]"
                                        : "bg-background/60 border border-white/10 rounded-[24px] rounded-tl-[4px] backdrop-blur-2xl shadow-lg"
                                )}
                            >
                                {!isUser && persona && (
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span className="font-bold text-[10px] uppercase tracking-wider text-primary">{persona.name}</span>
                                    </div>
                                )}
                                <div className="text-foreground/90">{msg.content}</div>
                                <div className={cn(
                                    "text-[9px] font-mono tracking-widest mt-2",
                                    isUser ? "text-primary/60 text-right" : "opacity-40 text-left"
                                )}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {isThinking && (
                    <div className="flex justify-center w-full my-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="relative overflow-hidden border border-white/10 bg-white/5 dark:bg-black/20 rounded-full px-5 py-2.5 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.12)] flex items-center gap-3">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10 animate-gradient-x mix-blend-overlay"></div>
                            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                            <span className="text-xs font-medium tracking-widest text-foreground/80 uppercase">
                                {t('orchestrator_working', 'Analyse en cours...')}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
