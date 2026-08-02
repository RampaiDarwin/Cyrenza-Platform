# Cyrenza BrandKit

This BrandKit is the **source of truth** for Cyrenza’s visual and verbal identity across product, marketing, and internal tools.

## Brand essence
- **Positioning**: Next-generation AI employee workspace for modern organizations.
- **Personality**: Calm, precise, modern, quietly confident.
- **Design principles**:
  - **Clarity over decoration**: reduce noise, elevate signal.
  - **Neutral-first**: monochrome UI with accent used intentionally.
  - **Fast to understand**: predictable hierarchy, consistent spacing, crisp type.
  - **Accessible by default**: strong contrast, visible focus, comfortable motion.

## Logo
- **Primary mark**: `cyrenza-logo.svg`
  - **Workspace**: `apps/workspace/public/cyrenza-logo.svg`
  - **Marketing**: `apps/marketing/public/cyrenza-logo.svg` (and white variants)
- **Color**: logo is **black by default** (`#000` fill). Prefer:
  - **On light**: black
  - **On dark**: white variant where available (e.g. `apps/marketing/public/cyrenza-logo-white.svg`)
- **Clear space**: keep at least **0.5× logo height** clear around the mark.
- **Minimum size**:
  - **Product nav**: 20–24px height (icon + wordmark area)
  - **Favicon**: use `cyrenza-favicon.svg`
- **Do not**:
  - Stretch, skew, or add effects
  - Recolor with arbitrary hues
  - Place on busy imagery without a solid/blurred backdrop

## Color system (canonical)
Cyrenza uses a **neutral-first palette** with a small set of accents.

- **Single source of truth (product)**: `apps/workspace/src/styles/tokens.css`
- **Usage rule**:
  - **Neutrals** drive 90–95% of UI (backgrounds, text, borders).
  - **Accents** are for highlights/tags/decorative emphasis — not for primary CTAs.
  - **Info** uses **teal** (not blue) in product tokens.

### Core semantic tokens (product)
Use semantic tokens rather than hard-coded hex where possible:
- `--background`, `--foreground`
- `--muted`, `--muted-foreground`
- `--border`, `--ring`
- `--success`, `--warning`, `--error`, `--info`

### Accent palette (decorative only)
From tokens:
- Purple: `--color-accent-purple`
- Orange: `--color-accent-orange`
- Teal: `--color-accent-teal`
- Pink: `--color-accent-pink`
- Yellow: `--color-accent-yellow`
- Green: `--color-accent-green`

## Typography
Cyrenza typography combines product precision with editorial authority.

- **Primary (sans)**: Cyrenza Sans — product UI, navigation, body copy, tables, and controls
- **Editorial (serif)**: Newsreader — selected marketing headlines, reports, articles, and quotations
- **Technical (mono)**: Geist Mono — source references, IDs, audit events, and code
- **Default tracking**: subtly tight (`-0.012em` globally; up to `-0.025em` for display text)

Use the shared `@cyrenza/brand/typography.css` entry point. Font files are
self-hosted in `packages/brand/fonts`; never add remote Google Fonts imports.
Newsreader is an accent, not a replacement for the product sans.

### Type scale (product tokens)
See `apps/workspace/src/styles/tokens.css`:
- `--text-sm` (14px), `--text-base` (16px), `--text-lg` (18px)
- Headings: `--text-xl` to `--text-5xl`

### Text rules
- Prefer **sentence case** in UI labels.
- Titles: **short, specific**, avoid hype.
- Use **muted** color for supporting text, never reduce font-size below 12px for essential UI.

## Layout, spacing, and radius
Cyrenza feels “dense but breathable”.

- **Spacing scale**: tokenized (see `--space-*`)
- **Radius**:
  - Default: `--radius` (8px)
  - Small UI (chips, tight controls): `--radius-sm` / `--radius-md`
- **Shadows**: subtle; use elevation sparingly.

## Interaction & motion
- **Focus**: always visible. Use `--ring` and an offset background.
- **Motion**:
  - Fast: 150ms, Normal: 200ms, Slow: 300ms
  - Avoid large bouncy motion in core workflow surfaces.
- **Loading**: small, quiet indicators (spinners, skeletons) — avoid full-screen blocking when possible.

## Components (preferred patterns)
- **Primary button**: neutral (black/near-black on light; light on dark).
- **Secondary / ghost**: transparent with muted hover background.
- **Destructive**: reserved for destructive actions only; always pair with confirmation.
- **Panels**: right-side panels for deep work; keep main canvas stable.

## Voice & tone
- **Default tone**: helpful, concise, non-judgmental.
- **Style**:
  - Lead with the action/outcome.
  - Use short sentences.
  - Prefer concrete nouns and verbs over adjectives.
- **Avoid**: “revolutionary”, “game-changing”, “unprecedented”, excessive exclamation.

### Microcopy examples
- **Good**: “Create workspace”, “Import files”, “Connection failed. Try again.”
- **Avoid**: “Let’s supercharge your productivity!”, “Oops! Something went terribly wrong!”

## Accessibility baseline
- Meet **WCAG AA** contrast for text and interactive controls.
- Support keyboard navigation for all actions.
- Don’t rely on color alone to convey status.

## Where tokens live
- **Workspace tokens**: `apps/workspace/src/styles/tokens.css`
- **Admin tokens**: `apps/admin/src/styles/tokens.css` (keep aligned unless intentionally diverging)

## Quick start (web)
If you’re building a new Cyrenza surface, prefer consuming semantic tokens via Tailwind `hsl(var(--token))` pattern, already used in `apps/workspace/tailwind.config.cjs`.
