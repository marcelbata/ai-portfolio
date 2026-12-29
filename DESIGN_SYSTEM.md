# LeadLens · Editorial Ledger

Visual-only redesign. Existing HTML, class names, content, routes and JavaScript remain unchanged. The entire system is in [`dist/style.css`](dist/style.css): no build step, JavaScript dependency or external typeface request.

## 01 — Design tokens

| Token | Value / purpose |
|---|---|
| `--bg` | #FAF7F2, ivory page |
| `--paper` / `--paper-raised` | #FFFDF9 / #F2EBE1, writing and panel surfaces |
| `--ink` | #1A1A2E, primary text |
| `--muted` | #5D514C, secondary text |
| `--accent` | #8C3B2E, principal action and selective emphasis |
| `--accent-hover` / `--accent-active` | #713024 / #5B271D |
| `--accent-tint` | #F5E8E1, secondary hover |
| `--gold` | #C9A227, decorative one-pixel rules and outlines only |
| `--gold-ink` | #765815, accessible dark gold for actual text |
| `--line` / `--control-border` | #D9CBB9 / #948375, fine ornamental vs. identifiable input boundary |
| `--font-display` | Georgia, Iowan Old Style, Palatino Linotype, serif |
| `--font-body` | Inter, system sans-serif |
| `--text-base` / `--leading-body` | 16 px / 1.65 |
| `--text-xs` / `--text-sm` | 13 px metadata, 14 px labels; body copy stays 16 px |
| `--text-h1` / `--text-h2` | fluid display sizes; app title has its own responsive token |
| `--space-1…--space-12` | 4, 8, 12, 16, 20, 24, 32, 40, 48 px |
| `--space-section` / `--space-gutter` | 80–120 px; at least 5vw lateral |
| `--radius-sm` / `--radius` / `--radius-panel` / `--radius-pill` | 6 / 8 / 10 / 999 px |
| `--shadow-paper` / `--shadow-hover` | 2 px vertical, low-opacity ink |
| `--focus-ring` | 3px solid terracotta, 3px offset |
| `--motion` / `--control-height` | 140ms ease / 44px minimum |
| `--paper-grain` | self-contained, 3.5%-opacity SVG grain; no external asset |

The gold highlight is not used as small text. Dark gold, muted ink and terracotta are readable on ivory and paper. Status text remains explicit, not color-only. Focus remains visible, with reduced-motion and forced-colors support. Keep terracotta as a small accent; avoid full-bleed accent blocks.

## 02 — Reference landing

Open [the portfolio landing](https://marcelbata.github.io/ai-portfolio/) and [the LeadLens application](https://marcelbata.github.io/ai-portfolio/projects/leadlens/). The landing uses an ivory masthead, serif headline, geometric linework, a 40/60 project spread and the original CTAs and copy. The app uses the same tokens in a compact 60/40 introduction and 40/60 work area.

## 03 — Component mapping for other pages

| Existing selector | Mapping |
|---|---|
| `body`, `.portfolio`, `.workspace` | paper ground + fine grain, constrained container with 5vw gutter |
| `.top`, `.brand`, `.logo`, `nav` | masthead, monogram in gold outline, ink links |
| `.hero`, `.app-intro`, `h1`, `h2`, `h3` | serif hierarchy, asymmetric composition; decorative linework only on landing |
| `.eyebrow`, `.mono` | compact tracked editorial labels / existing sequence numbers |
| `.button`, `button`, `#run` | primary terracotta; one primary action per screen section |
| `.secondary`, `.project .button`, `.plain` | outline or underlined secondary; accent tint on hover, no heavy shadow |
| `.project`, `.visual`, `.project-detail` | 40/60 split, paper inset, gold editorial separator |
| `.tag`, `.chips span`, `.pill` | outlined, rounded badges; status remains written explicitly |
| `.app-intro`, `.notice`, `.stats` | 60/40 introduction, inset annotation, ruled statistics |
| `.work-grid`, `.panel`, `.section-head` | 40/60 input/queue, restrained paper panels and gold rules |
| `.panel textarea`, `select`, `.field` | visible borders, 44px control height, readable text, hover/focus/disabled states |
| `.result`, `.result-header`, `.message`, `.route` | paper ledger, existing categories and message order unchanged |
| `.track`, `.fill`, `.hint`, `#error` | restrained progress accent, ruled hint, dark error text with existing message |
| `.profile`, `footer` | spacious asymmetric editorial sections, hairline separation |

Keep the 720px breakpoint: existing multi-column layouts become single-column with original DOM order. The three statistics remain in a flexible grid, allowing text to wrap. Retain all existing IDs, classes, event handlers and button labels; prefer token aliases and selector mapping to introducing new UI. No changes to page hierarchy or functionality are required.
