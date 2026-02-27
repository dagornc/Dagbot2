import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Moon, Sun, Plus, Menu, FileText, FileDown, Activity, Users, MessageSquare, BarChart2, X } from 'lucide-react'
import { DiscussionSettings } from './components/debate/DiscussionSettings'
import { ArenaLayout } from './components/debate/ArenaLayout'
import { ArenaGraph } from './components/debate/ArenaGraph'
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
import { cn } from '@/lib/utils'

function App() {
  const { t, i18n } = useTranslation()
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const stored = localStorage.getItem('theme')
    return stored ? stored === 'dark' : true
  })
  const [view, setView] = useState<'home' | 'setup' | 'arena'>('home')
  const [templates, setTemplates] = useState([])
  const [currentDiscussion, setCurrentDiscussion] = useState<any>(null)
  const [isThinking, setIsThinking] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 768 : true)
  const [debateTemplates, setDebateTemplates] = useState<DebateTemplate[]>([])
  const [showAnalytics, setShowAnalytics] = useState(false)
  const [viewMode, setViewMode] = useState<'feed' | 'graph'>('feed')
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0)
  const [discussionToDelete, setDiscussionToDelete] = useState<string | null>(null)
  const [stats, setStats] = useState({ total_debates: '...', total_messages: '...', active_personas: '...' })
  const [backendOnline, setBackendOnline] = useState(true)

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/stats`)
      if (res.ok) {
        const data = await res.json()
        setStats(data)
        setBackendOnline(true)
      }
    } catch {
      setBackendOnline(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const int = setInterval(fetchStats, 30000)
    return () => clearInterval(int)
  }, [])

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
      .catch(() => setBackendOnline(false))
  }

  useEffect(() => {
    fetchTemplates()
    fetch(`${API_BASE_URL}/debate-templates`)
      .then(res => res.json())
      .then(setDebateTemplates)
      .catch(() => setBackendOnline(false))
  }, [])

  const toggleLanguage = () => {

    const primaryLang = i18n.language.split('-')[0]
    const nextLang = primaryLang === 'fr' ? 'en' : 'fr'
    i18n.changeLanguage(nextLang)
  }

  const handleToggleDarkMode = () => {
    const newMode = !isDarkMode
    setIsDarkMode(newMode)
    localStorage.setItem('theme', newMode ? 'dark' : 'light')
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
    toast.success(format === 'html' ? t('export_html') : t('export_md'));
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
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="h-8 w-8" aria-label={t('toggle_sidebar')}>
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
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="uppercase text-xs font-bold" aria-label={t('language')}>
              {i18n.language.split('-')[0].toUpperCase()}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleToggleDarkMode} className="h-8 w-8" aria-label={isDarkMode ? t('switch_to_light') : t('switch_to_dark')}>
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <>
            {/* Mobile backdrop — closes sidebar on tap */}
            <div
              className="fixed inset-0 z-30 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <HistorySidebar
              onSelect={(id) => {
                handleSelectHistory(id)
                if (window.innerWidth < 768) setSidebarOpen(false)
              }}
              onDelete={handleDeleteHistory}
              onNew={() => {
                setView('setup')
                if (window.innerWidth < 768) setSidebarOpen(false)
              }}
              selectedId={currentDiscussion?.id}
              refreshTrigger={historyRefreshTrigger}
            />
          </>
        )}

        <main className="flex-1 overflow-y-auto container py-8 px-4 sm:px-8 max-w-5xl mx-auto">
          {view === 'home' && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-10 animate-in fade-in zoom-in duration-700 relative">
              {/* Subtle background glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

              {!backendOnline && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-destructive/10 text-destructive border border-destructive/20 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest animate-pulse">
                  {t('backend_offline', 'Backend Hors Ligne • Reconnexion...')}
                </div>
              )}

              <div className="space-y-6">
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent drop-shadow-sm">
                  {t('hero_title')}
                </h1>
                <p className="text-lg sm:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                  {t('hero_subtitle')}
                </p>
              </div>

              <button
                onClick={() => setView('setup')}
                disabled={!backendOnline}
                className="group relative flex items-center gap-3 px-12 py-6 bg-primary text-primary-foreground rounded-full font-bold shadow-[0_0_40px_-10px_rgba(0,123,255,0.5)] hover:shadow-[0_0_60px_-15px_rgba(0,123,255,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden disabled:opacity-50 disabled:grayscale disabled:scale-100"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                <Plus size={28} className="relative z-10" />
                <span className="text-xl relative z-10 uppercase tracking-widest">{t('new_discussion')}</span>
              </button>

              {/* Stats Bar — in normal flow, crisp design */}
              <div className="w-full max-w-3xl grid grid-cols-3 gap-8 glass-card p-8 rounded-[2rem] border-white/5 animate-in slide-in-from-bottom-8 duration-700 delay-300">
                <div className="flex flex-col items-center justify-center space-y-2">
                  <Activity size={24} className="text-primary/70 mb-1" />
                  <span className="text-3xl font-mono font-bold text-foreground">{stats.total_debates}</span>
                  <span className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground/60">{t('stats_total_debates')}</span>
                </div>
                <div className="flex flex-col items-center justify-center space-y-2 border-x border-white/5">
                  <MessageSquare size={24} className="text-primary/70 mb-1" />
                  <span className="text-3xl font-mono font-bold text-foreground">
                    {typeof stats.total_messages === 'number' && stats.total_messages >= 1000
                      ? (stats.total_messages / 1000).toFixed(1) + 'k'
                      : stats.total_messages}
                  </span>
                  <span className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground/60">{t('stats_ai_messages')}</span>
                </div>
                <div className="flex flex-col items-center justify-center space-y-2">
                  <Users size={24} className="text-primary/70 mb-1" />
                  <span className="text-3xl font-mono font-bold text-foreground">{stats.active_personas}</span>
                  <span className="text-xs uppercase font-bold tracking-[0.2em] text-muted-foreground/60">{t('stats_active_personas')}</span>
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
            <div className="flex flex-col h-full max-h-full animate-in fade-in duration-500 overflow-hidden -mt-4 lg:-mt-8">
              {/* Arena Header */}
              <div className="flex items-center justify-between mb-6 shrink-0 bg-background/50 backdrop-blur-sm p-4 rounded-2xl border border-white/5 shadow-sm">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">{currentDiscussion.title}</h1>
                  <p className="text-xs text-muted-foreground mt-1 opacity-70 italic line-clamp-1">"{currentDiscussion.primer}"</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode(prev => prev === 'feed' ? 'graph' : 'feed')}
                    className={cn("rounded-xl h-9 px-3 border transition-all text-xs font-bold uppercase tracking-wider", viewMode === 'graph' ? "bg-primary/10 border-primary/30 text-primary" : "border-white/10 hover:border-white/20")}
                  >
                    {viewMode === 'feed' ? 'Graph' : 'Feed'}
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className={cn("rounded-xl h-9 w-9 border transition-all", showAnalytics ? "bg-primary/10 border-primary/30 text-primary shadow-[0_0_15px_rgba(0,123,255,0.1)]" : "border-white/10 hover:border-white/20")}
                    aria-label={t('toggle_analytics')}
                    title={t('toggle_analytics')}
                  >
                    <BarChart2 size={18} />
                  </Button>

                  <div className="h-4 w-px bg-white/10 mx-1" />

                  <div className="flex items-center bg-white/5 rounded-xl border border-white/5 p-1 gap-1">
                    <Button variant="ghost" size="sm" onClick={() => handleExport('md')} className="h-7 text-xs font-bold uppercase tracking-wider rounded-lg px-2" title={t('export_md')}>
                      <FileText size={14} className="mr-1.5" />
                      MD
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleExport('html', true)} className="h-7 text-xs font-bold uppercase tracking-wider rounded-lg px-2" title={t('export_pdf')}>
                      <FileDown size={14} className="mr-1.5" />
                      PDF
                    </Button>
                  </div>
                </div>
              </div>

              {/* Message Feed Area */}
              <div className="flex-1 min-h-0 relative mb-6">
                {viewMode === 'feed' ? (
                  <ArenaLayout
                    messages={currentDiscussion.messages}
                    personas={currentDiscussion.personas}
                    isThinking={isThinking}
                  />
                ) : (
                  <ArenaGraph
                    messages={currentDiscussion.messages}
                    personas={currentDiscussion.personas}
                    isThinking={isThinking}
                  />
                )}

                {showAnalytics && (
                  <div className="absolute inset-0 z-20 bg-background/95 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in slide-in-from-right-10 duration-500 rounded-3xl border border-white/10 shadow-2xl">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold uppercase tracking-widest text-xs opacity-50">{t('analytics')}</h3>
                      <Button variant="ghost" size="icon" onClick={() => setShowAnalytics(false)} className="h-8 w-8 rounded-full">
                        <X size={16} />
                      </Button>
                    </div>
                    <DebateAnalytics
                      messages={currentDiscussion.messages}
                      personas={currentDiscussion.personas}
                      createdAt={currentDiscussion.created_at}
                    />
                  </div>
                )}
              </div>

              {/* Interaction & Controls Area (Sticky at bottom) */}
              <div className="shrink-0 space-y-4 pb-4 animate-in slide-in-from-bottom-6 duration-700">
                <HumanIntervention onSend={handleIntervene} disabled={isThinking} />

                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <SpectatorMode
                      onNextTurn={() => handleNextStep(currentDiscussion.id)}
                      disabled={isThinking}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleNextStep(currentDiscussion.id, true)}
                      disabled={isThinking}
                      className="rounded-2xl h-12 px-6 border-white/10 hover:bg-white/5 font-bold uppercase tracking-widest text-xs transition-all"
                    >
                      {t('ai_summary')}
                    </Button>
                    <Button
                      onClick={() => handleNextStep(currentDiscussion.id)}
                      disabled={isThinking}
                      className="rounded-2xl h-12 px-10 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(0,123,255,0.3)] hover:shadow-[0_0_30px_rgba(0,123,255,0.4)] transition-all"
                    >
                      {t('next_turn')}
                    </Button>
                  </div>
                </div>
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
