import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HumanInterventionProps {
    onSend: (content: string) => void;
    disabled?: boolean;
}

export const HumanIntervention: React.FC<HumanInterventionProps> = ({ onSend, disabled }) => {
    const { t } = useTranslation();
    const [content, setContent] = useState('');

    const handleSend = () => {
        if (content.trim()) {
            onSend(content);
            setContent('');
        }
    };

    return (
        <div className="flex gap-2 p-2 bg-background/60 backdrop-blur-2xl rounded-full shadow-[0_15px_50px_-10px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-4 duration-500 border border-white/10 ring-1 ring-white/5 mx-4 mb-4 relative group/input">
            <div className="absolute inset-0 bg-primary/5 rounded-full opacity-0 group-focus-within/input:opacity-100 transition-opacity duration-500 pointer-events-none" />
            <input
                type="text"
                placeholder={t('intervene_placeholder')}
                className="flex-1 bg-transparent border-none outline-none text-base px-6 py-3 placeholder:text-muted-foreground/40 font-medium relative z-10"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={disabled}
            />
            <button
                onClick={handleSend}
                disabled={disabled || !content.trim()}
                className="p-3.5 rounded-full bg-primary text-primary-foreground shadow-[0_0_20px_-5px_rgba(0,123,255,0.5)] hover:shadow-[0_0_30px_-5px_rgba(0,123,255,0.7)] hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:grayscale flex items-center justify-center relative z-10"
                title={t('send_message')}
            >
                <Send size={20} strokeWidth={2.5} className={cn(content.trim() && "translate-x-0.5 -translate-y-0.5 transition-transform duration-300")} />
            </button>
        </div>
    );
};
