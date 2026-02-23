import React from 'react';
import { useTranslation } from 'react-i18next';
import {
    RotateCcw, Target, Swords, HelpCircle,
    Shuffle, Handshake, FlameKindling
} from 'lucide-react';

const MODES = [
    { key: 'ROUND_ROBIN', icon: RotateCcw, color: 'from-blue-500/20 to-blue-600/10', ring: 'ring-blue-500/60' },
    { key: 'DIRECTED', icon: Target, color: 'from-emerald-500/20 to-emerald-600/10', ring: 'ring-emerald-500/60' },
    { key: 'CONTRADICTORY', icon: Swords, color: 'from-red-500/20 to-red-600/10', ring: 'ring-red-500/60' },
    { key: 'SOCRATIC', icon: HelpCircle, color: 'from-violet-500/20 to-violet-600/10', ring: 'ring-violet-500/60' },
    { key: 'FREE_FOR_ALL', icon: Shuffle, color: 'from-amber-500/20 to-amber-600/10', ring: 'ring-amber-500/60' },
    { key: 'CONVERGENCE', icon: Handshake, color: 'from-cyan-500/20 to-cyan-600/10', ring: 'ring-cyan-500/60' },
    { key: 'DEVILS_ADVOCATE', icon: FlameKindling, color: 'from-orange-500/20 to-orange-600/10', ring: 'ring-orange-500/60' },
] as const;

interface OrchestrationModeSelectorProps {
    value: string;
    onChange: (mode: string) => void;
}

export const OrchestrationModeSelector: React.FC<OrchestrationModeSelectorProps> = ({
    value, onChange,
}) => {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            {/* ── Mode Selection ────────────────────────────── */}
            <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-60 px-2">
                    {t('orchestration_mode_label')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {MODES.map(({ key, icon: Icon, color, ring }) => {
                        const isSelected = value === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onChange(key)}
                                className={`
                    group relative flex flex-col items-start gap-2 p-4 rounded-2xl border text-left
                    transition-all duration-300 cursor-pointer overflow-hidden
                    ${isSelected
                                        ? `border-transparent ring-2 ${ring} bg-gradient-to-br ${color} scale-[1.02] shadow-lg`
                                        : 'border-white/10 bg-background/40 backdrop-blur-xl hover:border-white/20 hover:bg-background/60'}`}
                            >
                                {isSelected && (
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                                )}
                                <div className={`p-2 rounded-xl transition-colors duration-300 ${isSelected ? 'bg-white/10' : 'bg-white/5 group-hover:bg-white/10'}`}>
                                    <Icon size={20} className={`transition-colors duration-300 ${isSelected ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                                </div>
                                <div className="relative z-10 space-y-0.5">
                                    <span className={`text-sm font-bold tracking-tight block transition-colors duration-300 ${isSelected ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>
                                        {t(`mode_${key.toLowerCase()}`)}
                                    </span>
                                    <span className="text-[11px] leading-tight text-muted-foreground/70 block">
                                        {t(`mode_${key.toLowerCase()}_desc`)}
                                    </span>
                                </div>
                                {isSelected && (
                                    <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary animate-pulse" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
