import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { History, MessageSquare, Plus, Trash2, Pencil, Check, X, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { API_BASE_URL } from '@/config';

interface DiscussionSummary {
    id: string;
    title: string;
    updated_at: string;
}

interface HistorySidebarProps {
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onNew: () => void;
    selectedId?: string;
    refreshTrigger?: number;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ onSelect, onDelete, onNew, selectedId, refreshTrigger }) => {
    const { t } = useTranslation();
    const [history, setHistory] = useState<DiscussionSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const filteredHistory = useMemo(
        () => history.filter((h) => h.title.toLowerCase().includes(searchQuery.toLowerCase())),
        [history, searchQuery]
    );

    const fetchHistory = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/discussions`);
            if (response.ok) {
                const data = await response.json();
                setHistory(data);
            }
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [selectedId, refreshTrigger]);

    useEffect(() => {
        if (editingId && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editingId]);

    const handleStartRename = (id: string, currentTitle: string) => {
        setEditingId(id);
        setEditTitle(currentTitle);
    };

    const handleConfirmRename = async () => {
        if (!editingId || !editTitle.trim()) return;
        try {
            const res = await fetch(`${API_BASE_URL}/discussions/${editingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: editTitle.trim() }),
            });
            if (res.ok) {
                setHistory((prev) =>
                    prev.map((h) => (h.id === editingId ? { ...h, title: editTitle.trim() } : h))
                );
            }
        } catch (error) {
            console.error("Failed to rename discussion", error);
        } finally {
            setEditingId(null);
        }
    };

    const handleCancelRename = () => {
        setEditingId(null);
        setEditTitle('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleConfirmRename();
        if (e.key === 'Escape') handleCancelRename();
    };

    return (
        <div className="flex flex-col h-full w-full max-w-[300px] border-r bg-muted/10 backdrop-blur-md animate-in slide-in-from-left duration-500
                        max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40 max-md:w-[280px] max-md:shadow-2xl max-md:bg-background/95">
            <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm">
                    <History className="h-4 w-4" />
                    <span>{t('library')}</span>
                </div>
                <Button variant="ghost" size="icon" onClick={onNew} className="h-8 w-8 rounded-full">
                    <Plus className="h-4 w-4" />
                </Button>
            </div>

            <div className="px-3 py-2">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                    <input
                        type="text"
                        placeholder={t('search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-8 pl-8 pr-3 text-xs rounded-full border border-white/10 bg-background/50 backdrop-blur-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                </div>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-2 space-y-1">
                    {loading ? (
                        <div className="space-y-2">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="animate-pulse p-3 rounded-2xl">
                                    <div className="flex items-start gap-3">
                                        <div className="h-4 w-4 rounded bg-muted/50" />
                                        <div className="flex-1 space-y-1.5">
                                            <div className="h-3 w-3/4 rounded bg-muted/50" />
                                            <div className="h-2 w-1/3 rounded bg-muted/30" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredHistory.length === 0 ? (
                        <div className="p-4 text-xs text-center opacity-40 italic">{searchQuery ? t('no_results') : t('no_discussions')}</div>
                    ) : (
                        filteredHistory.map((item) => (
                            <div key={item.id} className="group relative">
                                {editingId === item.id ? (
                                    <div className="flex items-center gap-1 p-2">
                                        <input
                                            ref={inputRef}
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            className="flex-1 h-8 px-2 text-sm rounded-lg border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                                        />
                                        <button
                                            onClick={handleConfirmRename}
                                            className="p-1.5 rounded-full text-primary hover:bg-primary/10 transition-colors"
                                        >
                                            <Check size={14} />
                                        </button>
                                        <button
                                            onClick={handleCancelRename}
                                            className="p-1.5 rounded-full text-muted-foreground hover:bg-muted transition-colors"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => onSelect(item.id)}
                                            className={cn(
                                                "w-full text-left p-3 rounded-2xl transition-all duration-300 overflow-hidden relative group/btn",
                                                "hover:bg-white/5 active:scale-95 border",
                                                selectedId === item.id
                                                    ? "bg-primary/10 border-primary/30 shadow-[0_0_15px_rgba(0,123,255,0.15)] ring-1 ring-primary/20"
                                                    : "bg-transparent border-transparent hover:border-white/10"
                                            )}
                                        >
                                            <div className="flex items-start gap-3 relative z-10">
                                                <div className={cn(
                                                    "p-1.5 rounded-lg shrink-0 mt-0.5 transition-colors duration-300",
                                                    selectedId === item.id ? "bg-primary/20 text-primary" : "bg-muted/10 text-muted-foreground group-hover/btn:bg-primary/10 group-hover/btn:text-primary/60"
                                                )}>
                                                    <MessageSquare className="h-4 w-4" />
                                                </div>
                                                <div className="flex-1 min-w-0 space-y-1">
                                                    <div className="text-sm font-semibold truncate pr-14 leading-tight">
                                                        {item.title}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-40">
                                                            {new Date(item.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            {selectedId === item.id && (
                                                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                                            )}
                                        </button>
                                        <div className="absolute top-2.5 right-2 z-20 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleStartRename(item.id, item.title);
                                                }}
                                                className="p-1.5 rounded-full bg-muted/50 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all"
                                                title={t('rename')}
                                            >
                                                <Pencil size={12} />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDelete(item.id);
                                                }}
                                                className="p-1.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all"
                                                title={t('delete')}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
