# Design system: "Echo"

> Living document. Tokens live in [src/index.css](../src/index.css) (`@theme`); primitives in [src/components/ui/](../src/components/ui/). Change tokens there, not with raw values in components. Supersedes "Ledger" (D-016).

## Direction

- **Feel:** Swiss-style, luxury-brutalist editorial. High contrast, monochrome, typography-first. Credible and calm, never "trading terminal".
- **Signature:** the **echo**: heavy uppercase display words with stacked, offset gray copies behind them (`EchoText` / `text-echo`). Used once per screen for the page's key word (TRADERS, DISCOVER, a trader's first name, SIGN IN).
- **Composition:** asymmetric grids, hairline rules, thin vertical dividers, large outline circles as background ornament, generous negative space. Dark sections (waitlist, footer) for the closing beat.
- **Not:** color accents, gradients-as-decoration, rounded "app" cards, drop shadows, emoji, candlestick imagery.

## Tokens

| Group | Token (utility) | Use |
| --- | --- | --- |
| Surfaces | `bg-paper` `#f2f2f2` | Headers, hero, alternating bands |
| | `bg-paper-soft` `#f6f6f6` | Page background |
| | `bg-surface` `#fbfbfb` | Cards, inputs |
| | `bg-ink-900` / `ink-950` | Dark sections, primary buttons, selected states |
| Lines | `border-line` / `border-line-strong` / `border-ink-950` | Hairlines / inputs + chips / emphasis |
| Ink scale | `ink-950 … ink-100` | The whole palette: text, fills, echo layers |
| Danger | `danger-50` / `danger-300` (on dark) / `danger-600` | Errors only, the single non-gray color |
| Echo | `--echo-1…4` (set on `:root`, overridden by `.on-dark`) | Echo layer grays |

Never use raw Tailwind palette colors or hex values in components. Add a token instead.

## Typography

| Role | Font | Utility | Where |
| --- | --- | --- | --- |
| Display | Syne 500–800 | `font-display` + `tracking-display` | Wordmark, headings, names, scores. 800 + uppercase for echo words |
| Accent | Instrument Serif *italic* | `font-serif italic` | One emphasised word per heading, in gray (“Find your *trading* people.”) |
| Body / UI | Geist | `font-sans` (default) | Paragraphs, inputs, chips |
| Meta | Geist Mono | `font-mono` | Eyebrows (`text-[11px] uppercase tracking-[0.2em+]`), distances, numbering |

Syne lacks some glyphs (e.g. `~`); keep display copy to letters, digits and basic punctuation.

## Components (`src/components/ui`)

- `EchoText`: heavy uppercase display with echo layers; `animate` (default on) slides the layers out on mount. Mark decorative instances `aria-hidden` and keep a real heading nearby.
- `Button` / `ButtonLink` (`button-classes.ts`): rectangular, uppercase, tracked. Variants `primary` (black), `secondary` (outline), `muted` (gray fill, on dark), `outline-light` (on dark), `inverse`, `ghost`, `pill` (rounded outline, nav CTA).
- `TextField`, `TextAreaField`, `SelectField`: square inputs, uppercase micro-labels, hint/error wired via `aria-describedby`.
- `ChipGroup`: thin pill toggles; selected = solid black. Each chip is a real checkbox.
- `Badge` (mono micro-label), `Avatar` (monochrome tone per user), `Card`, `Alert`, `Spinner`, `EmptyState`, `Logo` (Syne 800 wordmark), `icons`.
- Layouts: `AppShell` (uppercase nav with underline active state; bottom tab bar on mobile), `CenteredShell`.

## Patterns

- **Mobile first.** Echo words are sized with `clamp(…, ~10–11.5vw, …)` so the longest word fits a 360px screen. Check at 390px.
- **Shared interests** on trader cards = solid black chips; non-shared = gray outline. Styles use dashed outlines.
- **Match score:** thin ring gauge; darker = stronger (≥ 75 black, ≥ 50 mid-gray, else light gray).
- **Location is never a pin.** Mono distance bands (`<5 mi`) or city only.
- **Demo data** is always labelled with the dashed `DemoDataBanner`.
- **Motion:** echo slide-out on the page's key word, staggered `animate-rise` on cards. Global `prefers-reduced-motion` support.
- **Accessibility:** black focus outline, labelled controls, `aria-live` results region, AA contrast (body text ≥ `ink-500` on paper).
