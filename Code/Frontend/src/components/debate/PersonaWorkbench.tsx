import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, X, Sparkles, Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { API_BASE_URL, API_HOST_URL } from '@/config';

interface Persona {
    id: string;
    name: string;
    role: string;
    description: string;
    avatar_url: string;
    max_words?: number;
}

interface PersonaWorkbenchProps {
    onSave: () => void;
    onClose: () => void;
    initialPersona?: Persona;
}

export const PersonaWorkbench: React.FC<PersonaWorkbenchProps> = ({ onSave, onClose, initialPersona }) => {
    const { t } = useTranslation();
    const [name, setName] = useState(initialPersona?.name || '');
    const [role, setRole] = useState(initialPersona?.role || '');
    const [description, setDescription] = useState(initialPersona?.description || '');
    const [avatarUrl, setAvatarUrl] = useState(initialPersona?.avatar_url || '');
    const [maxWords, setMaxWords] = useState<number | ''>(initialPersona?.max_words || '');
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`${API_BASE_URL}/personas/upload-avatar`, {
                method: 'POST',
                body: formData,
            });
            if (res.ok) {
                const data = await res.json();
                setAvatarUrl(`${API_HOST_URL}${data.url}`);
            } else {
                console.error("Upload failed");
            }
        } catch (error) {
            console.error("Upload error", error);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleSave = async () => {
        if (!name || !role || !description) return;

        setIsSaving(true);
        const persona = {
            id: initialPersona?.id || uuidv4(),
            name,
            role,
            description,
            avatar_url: avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${name}`,
            max_words: maxWords === '' ? null : Number(maxWords),
        };

        try {
            const res = await fetch(`${API_BASE_URL}/personas/saved`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(persona)
            });
            if (res.ok) {
                onSave();
                onClose();
            }
        } catch (error) {
            console.error("Failed to save persona", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="glass-card p-6 space-y-6 animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full" aria-label={t('persona_cancel')}>
                    <X size={18} />
                </Button>
            </div>

            <div className="flex items-center gap-3 border-b pb-4">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                    <Sparkles size={20} />
                </div>
                <div>
                    <h2 className="text-xl font-bold tracking-tight">{t('persona_workbench_title')}</h2>
                    <p className="text-xs text-muted-foreground">{t('persona_workbench_subtitle')}</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">{t('persona_name')}</label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('persona_name_placeholder')}
                            className="rounded-xl border-white/10"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">{t('persona_role')}</label>
                        <Input
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder={t('persona_role_placeholder')}
                            className="rounded-xl border-white/10"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">{t('system_instructions_label')}</label>
                    <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t('persona_description_placeholder')}
                        className="min-h-[120px] rounded-2xl border-white/10 resize-none"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">{t('persona_avatar_url')}</label>
                        <div className="flex gap-2">
                            <Input
                                value={avatarUrl}
                                onChange={(e) => setAvatarUrl(e.target.value)}
                                placeholder="https://..."
                                className="rounded-xl border-white/10 flex-1"
                            />
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                            />
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="rounded-xl shrink-0"
                                type="button"
                                title={t('upload_avatar')}
                            >
                                <Upload size={16} />
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-60">{t('max_words_label')}</label>
                        <Input
                            type="number"
                            min="1"
                            value={maxWords}
                            onChange={(e) => setMaxWords(e.target.value === '' ? '' : Number(e.target.value))}
                            placeholder={t('max_words_placeholder')}
                            className="rounded-xl border-white/10"
                        />
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-end gap-3">
                <Button variant="ghost" onClick={onClose} className="rounded-xl">{t('persona_cancel')}</Button>
                <Button
                    onClick={handleSave}
                    disabled={isSaving || !name || !role || !description}
                    className="rounded-xl px-8 shadow-lg shadow-primary/20"
                >
                    <Save size={18} className="mr-2" />
                    {t('save')}
                </Button>
            </div>
        </div>
    );
};
