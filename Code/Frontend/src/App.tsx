import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Moon, Sun, Plus, Menu, FileText, FileDown, Activity, Users, MessageSquare } from 'lucide-react'
import { DiscussionSettings } from './components/debate/DiscussionSettings'
import { ArenaLayout } from './components/debate/ArenaLayout'
import { HumanIntervention } from './components/debate/HumanIntervention'
import { HistorySidebar } from './components/debate/HistorySidebar'
import { TemplateSelector, type DebateTemplate } from './components/debate/TemplateSelector'
import { DebateAnalytics } from './components/debate/DebateAnalytics'
import { SpectatorMode } from './components/debate/SpectatorMode'
import { Button } from './components/ui/button'
import { API_BASE_URL } from './config'
import { toast } from 'sonner'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { ConfirmDialog } from './components/ui/confirm-dialog'

function App() {
  const { t, i18n } = useTranslation()
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [view, setView] = useState<'home' | 'setup' | 'arena'>('home')
  const [templates, setTemplates] = useState([])
  const [currentDiscussion, setCurrentDiscussion] = useState<any>(null)
  const [isThinking, setIsThinking] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [debateTemplates, setDebateTemplates] = useState<DebateTemplate[]>([])
  const [showAnalytics, setShowAnalytics] = useState(false)
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0)
  const [discussionToDelete, setDiscussionToDelete] = useState<string | null>(null)

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const fetchTemplates = () => {
    fetch(`${API_BASE_URL}/personas/templates`)
      .then(res => res.json())
      .then(setTemplates)
  }

  useEffect(() => {
    fetchTemplates()
    fetch(`${API_BASE_URL}/debate-templates`)
      .then(res => res.json())
      .then(setDebateTemplates)
      .catch(() => { })
  }, [])

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'fr' ? 'en' : 'fr'
    i18n.changeLanguage(nextLang)
  }

  const handleStartDiscussion = async (settings: any) => {
    setIsThinking(true)
    const res = await fetch(`${API_BASE_URL}/discussions/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: settings.title,
        primer: settings.primer,
        orchestration_mode: settings.orchestration_mode || 'DIRECTED',
        language: i18n.language,
        personas: settings.selectedPersonas.map((p: any) => ({
          ...p,
          llm_config: p.llm_config || { provider: 'OPENROUTER', model_name: 'google/gemini-2.0-flash-001' }
        }))
      })
    })
    const discussion = await res.json()
    setCurrentDiscussion(discussion)
    setView('arena')
    setIsThinking(false)

    // Auto-start first turn: Orchestrator first, then first persona
    await handleNextStep(discussion.id, false, true)
    await handleNextStep(discussion.id)
  }

  const handleSelectHistory = async (id: string) => {
    setIsThinking(true)
    try {
      const res = await fetch(`${API_BASE_URL}/discussions/${id}`)
      if (res.ok) {
        const discussion = await res.json()
        setCurrentDiscussion(discussion)
        setView('arena')
      }
    } catch (error) {
      console.error("Failed to load history", error)
      toast.error(t('error_generic'))
    } finally {
      setIsThinking(false)
    }
  }

  const handleDeleteHistory = (id: string) => {
    setDiscussionToDelete(id)
  }

  const executeDeleteHistory = async () => {
    if (!discussionToDelete) return
    const id = discussionToDelete
    try {
      const res = await fetch(`${API_BASE_URL}/discussions/${id}`, { method: 'DELETE' })
      if (res.ok) {
        if (currentDiscussion?.id === id) {
          setCurrentDiscussion(null)
          setView('home')
        }
        setHistoryRefreshTrigger(prev => prev + 1)
        toast.success(t('discussion_deleted'))
      }
    } catch (error) {
      console.error("Failed to delete history", error)
      toast.error(t('error_generic'))
    } finally {
      setDiscussionToDelete(null)
    }
  }

  const handleNextStep = async (id: string, isSummary: boolean = false, useOrchestrator: boolean = false) => {
    setIsThinking(true);

    // Summaries still use the non-streaming endpoint
    if (isSummary) {
      try {
        const res = await fetch(`${API_BASE_URL}/discussions/${id}/summary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        const newMessage = await res.json();
        setCurrentDiscussion((prev: any) => ({
          ...prev,
          messages: [...prev.messages, newMessage]
        }));
      } catch (error) {
        console.error('Error in summary:', error);
      } finally {
        setIsThinking(false);
      }
      return;
    }

    // ── SSE streaming for regular steps ─────────────────────────────
    // Add a placeholder message that will get content streamed into it
    const placeholderId = `stream-${Date.now()}`;
    setCurrentDiscussion((prev: any) => ({
      ...prev,
      messages: [...prev.messages, {
        role: 'assistant',
        persona_id: null,
        content: '',
        timestamp: new Date().toISOString(),
        _streamId: placeholderId,
      }]
    }));

    try {
      const res = await fetch(`${API_BASE_URL}/discussions/${id}/step/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ use_orchestrator: useOrchestrator })
      });

      if (!res.body) throw new Error('No response body');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // Process SSE messages
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = JSON.parse(line.slice(6));

          if (payload.token) {
            // Append token to the streaming message
            setCurrentDiscussion((prev: any) => {
              const msgs = [...prev.messages];
              const streamIdx = msgs.findIndex((m: any) => m._streamId === placeholderId);
              if (streamIdx !== -1) {
                msgs[streamIdx] = {
                  ...msgs[streamIdx],
                  content: msgs[streamIdx].content + payload.token,
                  persona_id: payload.persona_id || msgs[streamIdx].persona_id,
                };
              }
              return { ...prev, messages: msgs };
            });
          }

          if (payload.done && payload.message) {
            // Replace placeholder with final message from backend
            setCurrentDiscussion((prev: any) => {
              const msgs = prev.messages.map((m: any) =>
                m._streamId === placeholderId ? payload.message : m
              );
              return { ...prev, messages: msgs };
            });
          }

          if (payload.error) {
            console.error('Stream error:', payload.error);
            // Remove the placeholder so it doesn't stay stuck as an empty bubble
            setCurrentDiscussion((prev: any) => ({
              ...prev,
              messages: prev.messages.filter((m: any) => m._streamId !== placeholderId)
            }));
            break;
          }
        }
      }
    } catch (error) {
      console.error('Error in streaming step:', error);
    } finally {
      setIsThinking(false);
    }
  }

  const handleIntervene = async (content: string) => {
    if (!currentDiscussion) return;
    setIsThinking(true);
    try {
      const res = await fetch(`${API_BASE_URL}/discussions/${currentDiscussion.id}/intervene`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      const newMessage = await res.json();
      setCurrentDiscussion((prev: any) => ({
        ...prev,
        messages: [...prev.messages, newMessage]
      }));

      // Auto-trigger next persona step after intervention
      handleNextStep(currentDiscussion.id);
    } catch (error) {
      console.error('Error in handleIntervene:', error);
      toast.error(t('error_generic'));
    } finally {
      setIsThinking(false);
    }
  }

  const handleExport = async (format: 'md' | 'html' = 'md', includeSummary: boolean = false) => {
    if (!currentDiscussion) return;
    const params = new URLSearchParams({ format });
    if (includeSummary) params.set('include_summary', 'true');
    window.open(`${API_BASE_URL}/discussions/${currentDiscussion.id}/export?${params}`, '_blank');
    toast.success(format === 'html' ? t('export_pdf') : t('export_md'));
  }

  const handleSelectTemplate = (tpl: DebateTemplate) => {
    // Pre-fill the setup form through DiscussionSettings
    // Select matching personas and start directly
    const selectedPersonas = templates.filter((p: any) => tpl.persona_ids.includes(p.id))
      .map((p: any) => ({
        ...p,
        llm_config: { provider: 'OPENROUTER', model_name: 'google/gemini-2.0-flash-001', temperature: 0.7 }
      }));
    handleStartDiscussion({ title: tpl.title, primer: tpl.primer, orchestration_mode: 'DIRECTED', selectedPersonas });
  }

  // ── Keyboard shortcuts ────────────────────────────────────────────
  const shortcuts = useMemo(() => ({
    'ctrl+enter': () => {
      if (view === 'arena' && currentDiscussion && !isThinking) {
        handleNextStep(currentDiscussion.id);
      }
    },
    'ctrl+e': () => {
      if (view === 'arena' && currentDiscussion) {
        handleExport();
      }
    },
  }), [view, currentDiscussion, isThinking]);
  useKeyboardShortcuts(shortcuts, view === 'arena');

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col overflow-hidden">
      <header className="z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="h-8 w-8">
              <Menu size={20} />
            </Button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
              <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">D2</span>
              </div>
              <span className="text-lg font-bold tracking-tight hidden sm:block">Arena</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="uppercase text-xs font-bold">
              {i18n.language}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsDarkMode(!isDarkMode)} className="h-8 w-8">
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <HistorySidebar
            onSelect={handleSelectHistory}
            onDelete={handleDeleteHistory}
            onNew={() => setView('setup')}
            selectedId={currentDiscussion?.id}
            refreshTrigger={historyRefreshTrigger}
          />
        )}

        <main className="flex-1 overflow-y-auto container py-8 px-4 sm:px-8 max-w-5xl mx-auto">
          {view === 'home' && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-12 animate-in fade-in zoom-in duration-700 relative">
              {/* Subtle background glows */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 pointer-events-none" />

              <div className="space-y-6">
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-br from-primary via-primary/80 to-transparent bg-clip-text text-transparent drop-shadow-sm">
                  {t('hero_title')}
                </h1>
                <p className="text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                  {t('hero_subtitle')}
                </p>
              </div>

              <button
                onClick={() => setView('setup')}
                className="group relative flex items-center gap-3 px-12 py-6 bg-primary text-primary-foreground rounded-full font-bold shadow-[0_0_40px_-10px_rgba(0,123,255,0.5)] hover:shadow-[0_0_60px_-15px_rgba(0,123,255,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                <Plus size={28} className="relative z-10" />
                <span className="text-xl relative z-10 uppercase tracking-widest">{t('new_discussion')}</span>
              </button>

              {/* Bottom Stats Bar */}
              <div className="absolute bottom-[-4rem] left-1/2 -translate-x-1/2 w-full max-w-3xl grid grid-cols-3 gap-4 glass-card p-4 rounded-3xl animate-in slide-in-from-bottom-8 duration-700 delay-300">
                <div className="flex flex-col items-center justify-center space-y-1 p-2">
                  <Activity size={20} className="text-primary/60 mb-1" />
                  <span className="text-2xl font-mono font-bold text-foreground">1,284</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Total Débats</span>
                </div>
                <div className="flex flex-col items-center justify-center space-y-1 p-2 border-l border-r border-white/5">
                  <MessageSquare size={20} className="text-primary/60 mb-1" />
                  <span className="text-2xl font-mono font-bold text-foreground">45.2k</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Messages IA</span>
                </div>
                <div className="flex flex-col items-center justify-center space-y-1 p-2">
                  <Users size={20} className="text-primary/60 mb-1" />
                  <span className="text-2xl font-mono font-bold text-foreground">12</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Personas Actifs</span>
                </div>
              </div>
            </div>
          )}

          {view === 'setup' && (
            <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500 space-y-6">
              {debateTemplates.length > 0 && (
                <>
                  <TemplateSelector templates={debateTemplates} onSelect={handleSelectTemplate} />
                  <div className="text-center text-xs text-muted-foreground/40 font-bold uppercase tracking-widest">
                    {t('templates_or_custom')}
                  </div>
                </>
              )}
              <DiscussionSettings
                templates={templates}
                onStart={handleStartDiscussion}
                onRefreshTemplates={fetchTemplates}
              />
            </div>
          )}

          {view === 'arena' && currentDiscussion && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">{currentDiscussion.title}</h1>
                  <p className="text-sm text-muted-foreground mt-1 opacity-70 italic">"{currentDiscussion.primer}"</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className="rounded-xl text-xs"
                  >
                    📊
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleNextStep(currentDiscussion.id, true)}
                    disabled={isThinking}
                    className="rounded-xl"
                  >
                    {t('ai_summary')}
                  </Button>
                  <Button
                    onClick={() => handleNextStep(currentDiscussion.id)}
                    disabled={isThinking}
                    className="rounded-xl px-8"
                  >
                    {t('next_turn')}
                  </Button>
                </div>
              </div>
              <HumanIntervention onSend={handleIntervene} disabled={isThinking} />
              <ArenaLayout
                messages={currentDiscussion.messages}
                personas={currentDiscussion.personas}
                isThinking={isThinking}
                onExport={() => handleExport('md')}
              />

              {showAnalytics && (
                <DebateAnalytics
                  messages={currentDiscussion.messages}
                  personas={currentDiscussion.personas}
                  createdAt={currentDiscussion.created_at}
                />
              )}

              <SpectatorMode
                onNextTurn={() => handleNextStep(currentDiscussion.id)}
                disabled={isThinking}
              />

              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => handleExport('md')} className="rounded-xl gap-1">
                  <FileText size={14} />
                  {t('export_md')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExport('html', true)} className="rounded-xl gap-1">
                  <FileDown size={14} />
                  {t('export_pdf')}
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>

      <ConfirmDialog
        open={!!discussionToDelete}
        title={t('delete')}
        message={t('delete_discussion_confirm')}
        onConfirm={executeDeleteHistory}
        onCancel={() => setDiscussionToDelete(null)}
      />
    </div>
  )
}

export default App
