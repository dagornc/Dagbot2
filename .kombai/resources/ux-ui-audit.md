# UX/UI Audit — DagBot2 AI Debate Arena
**Date:** 2026-02-26  
**Stack:** React 19 · Vite · shadcn · Tailwind v4 · react-i18next · Lucide

---

## Summary

The app has strong foundations — good glassmorphism dark theme, coherent color palette (Electric Blue #007BFF + Obsidian Black), and solid component structure. However, there are **critical layout bugs on mobile**, several UX inconsistencies, a few i18n gaps, and missing error states that need addressing.

---

## 🔴 Critical Issues

### 1. Mobile Layout — Sidebar Overlays Content
**File:** `App.tsx`, `HistorySidebar.tsx`

`sidebarOpen` defaults to `true` on all screen sizes. On mobile, the sidebar uses `max-md:fixed` positioning (HistorySidebar.tsx:98) which overlays the entire main content, rendering the app unusable on small screens.

**Fix:** Default `sidebarOpen` to `false` on mobile, or auto-close on mobile when a discussion is selected.

```tsx
// App.tsx
const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);

// Or with useEffect:
useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  };
  handleResize();
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);
```

Also, on mobile there is **no backdrop/overlay** behind the fixed sidebar to allow closing it by clicking outside.

---

### 2. Stats Bar Positioned Below Viewport
**File:** `App.tsx:354`

The stats bar uses `absolute bottom-[-4rem]` which positions it 4rem *below* the content block. Combined with `overflow-hidden` on parent or viewport clipping, the stats bar is partially or completely invisible without scrolling. This is a functional dead zone — users don't understand they need to scroll to see it.

```tsx
// Current (broken):
className="absolute bottom-[-4rem] left-1/2 ..."

// Fix: Remove absolute + negative bottom, use static layout instead:
className="w-full max-w-3xl grid grid-cols-3 gap-4 glass-card p-4 rounded-3xl mt-12 ..."
```

---

## 🟠 High-Priority Issues

### 3. Language Switcher Displays Full Locale Code
**File:** `App.tsx:309`

`i18n.language` returns the full BCP-47 tag `"fr-FR"` (or `"en-US"`), but the button displays it as-is, resulting in **"FR-FR"** and **"EN-EN"** labels which look like a bug.

```tsx
// Current:
{i18n.language}

// Fix: Extract just the primary subtag:
{i18n.language.split('-')[0].toUpperCase()}
```

---

### 4. Hardcoded Fake Stats on Home Screen
**File:** `App.tsx:358–368`

The stats block shows `1,284 Total Débats`, `45.2k Messages IA`, `12 Personas Actifs` — all hardcoded. These numbers are misleading in a real app context and are in French even in English mode.

**Fix:** Either fetch real stats from the backend (`/api/v1/stats` endpoint — add if missing), or remove the stats bar. Labels must also go through `t()`.

---

### 5. No Error State for Failed API Connection
**File:** `App.tsx`, `HistorySidebar.tsx`

When the backend is unreachable, the UI silently fails — no toast, no banner, no empty-state explanation. The user sees "Aucune discussion" without any indication the server is down.

**Fix:** Show a connection error banner or a dismissible `toast.error()` on first load failure.

```tsx
// HistorySidebar.tsx — in fetchHistory catch block:
catch (error) {
  console.error("Failed to fetch history", error);
  toast.error(t('error_connection')); // add key to i18n
}
```

---

### 6. Hero Title Line-Breaks Awkwardly
**File:** `App.tsx:336`

At 1280px, `text-6xl md:text-8xl` causes "Affrontement d'Esprit" then **"IA"** alone on a line. The gradient clip also bleeds to transparent, making the last word ("IA") nearly invisible at certain viewport widths.

**Fix:** Add `text-balance` utility or use `<br />` to control breaks. Also consider reducing to `text-5xl md:text-7xl` to avoid line-wrap issues.

---

## 🟡 Medium-Priority Issues

### 7. Untranslated Text in PersonaSelector
**File:** `PersonaSelector.tsx:35`

Hardcoded French string not going through i18n:
```tsx
// Current:
<span ...>Créer un Persona</span>

// Fix:
const { t } = useTranslation();
<span ...>{t('create_persona')}</span>
```
Same issue: `title="Supprimer le persona"` and `title="Modifier le persona"` (lines 81, 97).

---

### 8. Light Mode — Glass Cards Lose Identity
**File:** `index.css:161–165`

In light mode, `.glass-card` uses `bg-background/40 backdrop-blur-2xl border border-white/10`. On a white background, `border-white/10` is invisible and `bg-background/40` makes the card nearly indistinguishable from the page background.

**Fix:** Use a dark border in light mode:
```css
.glass-card {
  @apply bg-background/40 backdrop-blur-2xl border border-border;
}
```

---

### 9. Dark Mode Preference Not Persisted
**File:** `App.tsx:19`

```tsx
const [isDarkMode, setIsDarkMode] = useState(true);
```
Dark mode always resets to `true` on page refresh. Users who switch to light mode lose their preference.

**Fix:** Persist preference in `localStorage`:
```tsx
const [isDarkMode, setIsDarkMode] = useState(
  () => localStorage.getItem('theme') !== 'light'
);
// In toggle:
const newMode = !isDarkMode;
setIsDarkMode(newMode);
localStorage.setItem('theme', newMode ? 'dark' : 'light');
```

---

### 10. Arena View — Action Buttons Need Tooltips
**File:** `App.tsx:400–420`

The `📊` analytics toggle button has no label, no `title`, and no accessible text. Icon-only buttons without `aria-label` fail accessibility.

```tsx
// Fix:
<Button
  variant="outline" size="sm"
  aria-label={t('toggle_analytics')}
  title={t('toggle_analytics')}
  onClick={() => setShowAnalytics(!showAnalytics)}
>
  📊
</Button>
```
Better: replace emoji with a proper `<BarChart2>` Lucide icon for consistency with the rest of the design system.

---

### 11. Missing Mobile Overlay for Sidebar
**File:** `App.tsx:319–327`

When the sidebar is open on mobile (fixed positioning), there is no semi-transparent backdrop/overlay behind it. Users cannot click to dismiss it, and must use the hamburger button which may not be obvious.

**Fix:** Add a full-screen overlay:
```tsx
{sidebarOpen && (
  <>
    {/* Mobile backdrop */}
    <div
      className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
      onClick={() => setSidebarOpen(false)}
    />
    <HistorySidebar ... />
  </>
)}
```

---

### 12. Spectator Mode Auto-Play Doesn't Stop When Thinking
**File:** `SpectatorMode.tsx:39–43`

The current code has a comment: *"Don't stop, just skip — the interval will re-fire"*. This means requests can queue up if the AI is slow. Multiple overlapping stream requests could crash the app or produce garbled output.

**Fix:** Either pause the timer when `disabled` is true, or clear and restart it after `disabled` becomes false.

---

## 🟢 Low-Priority / Polish Issues

### 13. Inline SVG Pencil Icon — Use Lucide Instead
**File:** `PersonaSelector.tsx:100`

There's a raw inline SVG for the pencil icon while the rest of the app uses Lucide React. This breaks consistency.

```tsx
// Current: raw <svg>...</svg>
// Fix:
import { Pencil } from 'lucide-react';
<Pencil size={14} />
```

---

### 14. `any` Types Used Extensively
**File:** `App.tsx` — multiple places

`handleStartDiscussion`, `handleNextStep`, and `handleIntervene` all use `any` for discussion objects, messages, and persona configs. This makes refactoring risky.

**Fix:** Create proper TypeScript interfaces in a `types.ts` file and replace `any` with typed interfaces.

---

### 15. Arena View — "Export PDF" Label is Misleading
**File:** `App.tsx:450`

The "Export PDF" button (`t('export_pdf')`) actually exports an HTML file, not a PDF. This misleads users who expect a PDF download.

**Fix:** Rename the i18n key and label to "Export HTML" or "Imprimer / PDF" to reflect what actually happens (browser print dialog → PDF).

---

### 16. OrchestrationMode Grid Layout — Unbalanced
**File:** `OrchestrationModeSelector.tsx` (inferred from screenshot)

The grid shows 4 modes on the top row and 3 on the second row, leaving an empty cell. This asymmetry looks unfinished.

**Fix:** Consider a 3-column grid with 2 rows (6 cells, 1 empty) or add a 7th mode/placeholder, or use `grid-cols-2 sm:grid-cols-3` that flows naturally.

---

### 17. Page Size is 3.2 MB
**Performance observation from audit**

`pageSize: 3262479` (3.2MB) is heavy for an SPA. This likely comes from unoptimized avatar images or large bundle.

**Fix:** Audit with `vite-bundle-visualizer`, add code splitting for heavy components (Analytics, Workbench), and ensure avatar images use optimized formats (WebP).

---

## Accessibility Checklist

| Element | Issue | Fix |
|---|---|---|
| Sidebar toggle (☰) | No `aria-label` | `aria-label={t('toggle_sidebar')}` |
| Dark mode button | No `aria-label` | `aria-label={isDarkMode ? t('switch_light') : t('switch_dark')}` |
| Analytics `📊` button | Emoji button, no label | Replace with Lucide icon + `aria-label` |
| Persona avatar `<img>` | Missing `alt` fallback | Already handled in `AvatarImg`, but ensure `alt` is always meaningful |
| Search input in sidebar | Missing `<label>` | Wrap in `<label>` or add `aria-label` |
| Streaming messages | New messages appear without announcement | Add `aria-live="polite"` to the messages container |

---

## i18n Gaps

| Location | Hardcoded Text |
|---|---|
| `PersonaSelector.tsx:35` | "Créer un Persona" |
| `PersonaSelector.tsx:81` | `title="Supprimer le persona"` |
| `PersonaSelector.tsx:97` | `title="Modifier le persona"` |
| `App.tsx:356` | "Total Débats", "Messages IA", "Personas Actifs" |
| `ArenaLayout.tsx:129` | `'Analyse en cours...'` (fallback string) |

---

## Quick Wins Summary

| Priority | Issue | Effort |
|---|---|---|
| 🔴 Critical | Mobile sidebar overlays content | Low |
| 🔴 Critical | Stats bar cut off below viewport | Low |
| 🟠 High | Language toggle shows "FR-FR" | Trivial |
| 🟠 High | Dark mode not persisted | Low |
| 🟠 High | No backend error feedback | Low |
| 🟠 High | Hero title wraps poorly | Low |
| 🟡 Medium | Untranslated strings | Low |
| 🟡 Medium | Light mode glass cards invisible | Low |
| 🟡 Medium | Analytics emoji button accessibility | Low |
| 🟡 Medium | Spectator auto-play overlapping requests | Medium |
