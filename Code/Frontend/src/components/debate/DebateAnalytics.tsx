import React, { useMemo, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';

interface Message {
    role: string;
    persona_id?: string;
    content: string;
    timestamp: string;
}

interface Persona {
    id: string;
    name: string;
    role: string;
    avatar_url: string;
}

interface DebateAnalyticsProps {
    messages: Message[];
    personas: Persona[];
    createdAt?: string;
}

export const DebateAnalytics: React.FC<DebateAnalyticsProps> = ({ messages, personas }) => {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, []);

    const stats = useMemo(() => {
        const totalTurns = messages.filter((m) => m.role === 'assistant').length;
        const totalWords = messages.reduce((acc, m) => acc + m.content.split(/\s+/).length, 0);
        const totalChars = messages.reduce((acc, m) => acc + m.content.length, 0);

        // Per-persona stats
        const perPersona = personas
            .filter((p) => !(p as any).is_orchestrator)
            .map((p) => {
                const msgs = messages.filter((m) => m.persona_id === p.id);
                return {
                    name: p.name,
                    turns: msgs.length,
                    words: msgs.reduce((acc, m) => acc + m.content.split(/\s+/).length, 0),
                    avgLength: msgs.length > 0
                        ? Math.round(msgs.reduce((acc, m) => acc + m.content.length, 0) / msgs.length)
                        : 0,
                };
            });

        // Duration
        let duration = '—';
        if (messages.length >= 2) {
            const first = new Date(messages[0].timestamp).getTime();
            const last = new Date(messages[messages.length - 1].timestamp).getTime();
            const diffMs = last - first;
            const mins = Math.floor(diffMs / 60000);
            const secs = Math.floor((diffMs % 60000) / 1000);
            duration = `${mins}m ${secs}s`;
        }

        return { totalTurns, totalWords, totalChars, perPersona, duration };
    }, [messages, personas]);

    if (messages.length === 0) return null;

    return (
        <div ref={containerRef} className="bg-background/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 flex flex-col gap-4 shadow-lg animate-in fade-in slide-in-from-right-4 duration-500 delay-150">
            <div className="flex items-center gap-3 text-sm font-bold border-b border-white/5 pb-3">
                <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
                    <BarChart3 size={18} />
                </div>
                {t('analytics_title')}
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-center transition-colors">
                    <div className="text-2xl font-extrabold text-primary">{stats.totalTurns}</div>
                    <div className="text-[10px] uppercase tracking-widest font-bold opacity-60 mt-1">{t('analytics_turns')}</div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-center transition-colors">
                    <div className="text-2xl font-extrabold text-primary">{stats.totalWords.toLocaleString()}</div>
                    <div className="text-[10px] uppercase tracking-widest font-bold opacity-60 mt-1">{t('analytics_tokens')}</div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-center transition-colors">
                    <div className="text-2xl font-extrabold text-primary">{stats.duration}</div>
                    <div className="text-[10px] uppercase tracking-widest font-bold opacity-60 mt-1">{t('analytics_duration')}</div>
                </div>
            </div>

            {/* Per-persona breakdown */}
            {stats.perPersona.length > 0 && (
                <div className="space-y-2">
                    {stats.perPersona.map((p) => (
                        <div key={p.name} className="flex items-center gap-3">
                            <span className="text-xs font-bold w-28 truncate">{p.name}</span>
                            <div className="flex-1 h-2 rounded-full bg-muted/30 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-primary/60 transition-all duration-500"
                                    style={{
                                        width: `${stats.totalTurns > 0 ? (p.turns / stats.totalTurns) * 100 : 0}%`,
                                    }}
                                />
                            </div>
                            <span className="text-[10px] font-mono opacity-50 w-16 text-right">
                                {p.turns} / {p.words}w
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
