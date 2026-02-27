import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Square, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SpectatorModeProps {
    onNextTurn: () => void;
    disabled?: boolean;
}

export const SpectatorMode: React.FC<SpectatorModeProps> = ({ onNextTurn, disabled }) => {
    const { t } = useTranslation();
    const [isPlaying, setIsPlaying] = useState(false);
    const [interval, setIntervalValue] = useState(10);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    // Track disabled via ref so the interval closure always sees the latest value
    const disabledRef = useRef(disabled);
    useEffect(() => { disabledRef.current = disabled; }, [disabled]);

    const stop = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setIsPlaying(false);
    }, []);

    const play = useCallback(() => {
        stop();
        setIsPlaying(true);
        // Fire immediately (only if not already thinking)
        if (!disabledRef.current) onNextTurn();
        timerRef.current = setInterval(() => {
            // Skip if a step is already in progress to avoid piling up requests
            if (!disabledRef.current) onNextTurn();
        }, interval * 1000);
    }, [interval, onNextTurn, stop]);

    // Cleanup on unmount
    useEffect(() => () => stop(), [stop]);

    return (
        <div className="bg-background/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 flex flex-col gap-4 shadow-lg animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center gap-3 text-sm font-bold border-b border-white/5 pb-3">
                <div className="p-1.5 rounded-lg bg-primary/20 text-primary">
                    <Timer size={18} />
                </div>
                {t('spectator_mode')}
            </div>

            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="text-xs uppercase tracking-widest font-bold opacity-60">
                        {t('spectator_interval')}
                    </label>
                    <span className="text-xs font-mono font-bold text-primary">{interval}s</span>
                </div>
                <input
                    type="range"
                    min={3}
                    max={30}
                    step={1}
                    value={interval}
                    onChange={(e) => setIntervalValue(Number(e.target.value))}
                    disabled={isPlaying}
                    className="w-full h-1.5 bg-muted rounded-full appearance-none cursor-pointer accent-primary"
                />
            </div>

            <div className="flex items-center justify-between pt-1">
                {isPlaying ? (
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={stop}
                        className="rounded-full px-5 h-9 gap-2 font-bold shadow-lg"
                    >
                        <Square size={14} className="fill-current" />
                        {t('spectator_stop')}
                    </Button>
                ) : (
                    <Button
                        size="sm"
                        onClick={play}
                        disabled={disabled}
                        className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-5 h-9 gap-2 font-bold shadow-[0_0_15px_-5px_rgba(0,123,255,0.4)] transition-all"
                    >
                        <Play size={14} className="fill-current" />
                        {t('spectator_auto_play')}
                    </Button>
                )}

                {isPlaying && (
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-[ping_1.5s_ease-in-out_infinite]" />
                        <span className="text-xs uppercase tracking-widest font-bold text-green-500">LIVE</span>
                    </div>
                )}
            </div>
        </div>
    );
};
