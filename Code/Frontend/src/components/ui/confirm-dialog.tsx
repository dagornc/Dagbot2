import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning';
    onConfirm: () => void;
    onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    title,
    message,
    confirmLabel = 'Supprimer',
    cancelLabel = 'Annuler',
    variant = 'danger',
    onConfirm,
    onCancel,
}) => {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCancel();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [open, onCancel]);

    if (!open) return null;

    const isDanger = variant === 'danger';

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={onCancel}
            />

            {/* Dialog */}
            <div
                ref={dialogRef}
                className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-background/95 backdrop-blur-2xl shadow-2xl shadow-black/30 animate-in zoom-in-95 fade-in slide-in-from-bottom-4 duration-300"
            >
                {/* Close button */}
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 p-1 rounded-full text-muted-foreground/50 hover:text-foreground hover:bg-white/10 transition-all"
                >
                    <X size={16} />
                </button>

                <div className="p-6 space-y-5">
                    {/* Icon + Title */}
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-2xl shrink-0 ${isDanger
                                ? 'bg-destructive/10 text-destructive'
                                : 'bg-amber-500/10 text-amber-500'
                            }`}>
                            <AlertTriangle size={24} />
                        </div>
                        <div className="space-y-1.5 pt-0.5">
                            <h3 className="text-lg font-bold tracking-tight leading-none">{title}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end pt-1">
                        <Button
                            variant="ghost"
                            onClick={onCancel}
                            className="rounded-xl px-5 font-semibold"
                        >
                            {cancelLabel}
                        </Button>
                        <Button
                            onClick={onConfirm}
                            className={`rounded-xl px-5 font-bold shadow-lg transition-all hover:scale-105 active:scale-95 ${isDanger
                                    ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-destructive/20'
                                    : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20'
                                }`}
                        >
                            {confirmLabel}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
