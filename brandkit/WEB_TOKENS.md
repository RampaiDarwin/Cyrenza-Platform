# Cyrenza Web Tokens (Copy/Paste)

This file is meant to be **copy/paste friendly** for web surfaces (marketing pages, microsites, docs portals) that want to look like Cyrenza without importing the full product token set.

## Canonical sources
- **Product truth**: `apps/workspace/src/styles/tokens.css`
- **Tailwind mapping example**: `apps/workspace/tailwind.config.cjs`

## Minimal CSS variables
Use these as a base; they align with the Workspace semantic tokens.

```css
:root {
  /* Neutrals */
  --cy-neutral-0: 0 0% 100%;
  --cy-neutral-50: 0 0% 98%;
  --cy-neutral-100: 0 0% 96%;
  --cy-neutral-200: 0 0% 90%;
  --cy-neutral-400: 0 0% 64%;
  --cy-neutral-500: 0 0% 45%;
  --cy-neutral-800: 0 0% 15%;
  --cy-neutral-900: 0 0% 9%;
  --cy-neutral-950: 0 0% 4%;

  /* Brand semantics */
  --cy-background: var(--cy-neutral-0);
  --cy-foreground: var(--cy-neutral-950);
  --cy-muted: var(--cy-neutral-100);
  --cy-muted-foreground: var(--cy-neutral-500);
  --cy-border: var(--cy-neutral-200);
  --cy-ring: var(--cy-neutral-400);

  /* Status */
  --cy-success: 142 76% 36%;
  --cy-warning: 38 92% 50%;
  --cy-error: 0 84% 60%;
  --cy-info: 173 80% 40%; /* Teal */

  /* Radius */
  --cy-radius: 0.5rem;
}

.dark {
  --cy-background: 0 0% 7%;
  --cy-foreground: 0 0% 98%;
  --cy-muted: 0 0% 14%;
  --cy-muted-foreground: 0 0% 64%;
  --cy-border: 0 0% 23%;
  --cy-ring: 0 0% 45%;
}
```

## Tailwind snippet (optional)

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--cy-background))",
        foreground: "hsl(var(--cy-foreground))",
        muted: "hsl(var(--cy-muted))",
        "muted-foreground": "hsl(var(--cy-muted-foreground))",
        border: "hsl(var(--cy-border))",
        ring: "hsl(var(--cy-ring))",
        success: "hsl(var(--cy-success))",
        warning: "hsl(var(--cy-warning))",
        error: "hsl(var(--cy-error))",
        info: "hsl(var(--cy-info))",
      },
      borderRadius: {
        cy: "var(--cy-radius)",
      },
    },
  },
};
```

## Typography defaults
- **Sans**: Cyrenza Sans
- **Editorial serif**: Newsreader
- **Mono**: Geist Mono

```css
html {
  font-family: var(--font-sans);
  letter-spacing: -0.012em;
}
.editorial {
  font-family: var(--font-editorial);
  font-optical-sizing: auto;
}
code, pre {
  font-family: var(--font-mono);
}
```
