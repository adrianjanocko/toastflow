# Site design system

One visual language for the landing studio (`/`) and the docs (`/docs`).

## Principles

- **Recognizable in a second.** The home page is a working studio that reads
  top to bottom: pick a look, edit the live preview in place, click a type to
  show it, copy the code.
- **One bold thing.** The big headline and the composer preview: one live
  toast on a calm surface. Everything else stays quiet.
- **Progressive disclosure.** Options live in collapsed sections that show a
  one-line summary of their state. Hints go into tooltips, not paragraphs.
- **What you see is what you copy.** Looks are plain `css` objects
  (`app/data/looks.ts`); the snippet prints exactly what the studio runs.

## Tokens (`app/app.css`)

| Token                                | Light                 | Dark                  |
| ------------------------------------ | --------------------- | --------------------- |
| `--site-bg`                          | `#ffffff`             | `#000000`             |
| `--site-surface`                     | `#f5f6f8`             | `#0d0e10`             |
| `--site-raised`                      | `#ffffff`             | `#15171a`             |
| `--site-text`                        | `#000000`             | `#ffffff`             |
| `--site-muted`                       | `#5d6470`             | `#a0a6b0`             |
| `--site-line` / `--site-line-strong` | `#e2e4e8` / `#c9ccd3` | `#212328` / `#33363d` |
| `--site-blue` (brand, focus, active) | `#3b82f6`             | same                  |
| `--site-green` (brand accent)        | `#10b981`             | same                  |

Palette comes from the logo (black tile, blue / white / green bars). Code
surfaces are always black. Nuxt UI uses `primary: blue`, `neutral: neutral`.

Radii: `--site-radius-sm` 8px (controls), `--site-radius` 12px (cards),
`--site-radius-lg` 20px (panels).

## Type

- **Schibsted Grotesk** for everything; headlines 800 with tight negative
  tracking, body 400/500.
- **JetBrains Mono** for code only.
- Sentence case everywhere; no all-caps labels.

## Icons

Tabler only (`i-tabler-*`), including Nuxt UI internals via `ui.icons` in
`app.config.ts`. Brand marks use `i-tabler-brand-*`.

## Components

- `components/ui/*`: own primitives built on **Reka UI** (`UiButton`,
  `UiSegmented`, `UiSwitch`, `UiField`, `UiHint`, `UiSection`, `UiCode`).
  Use these on custom pages instead of ad-hoc markup.
- `components/studio/*`: the studio panels, sharing state through
  `providePlayground()` / `usePlayground()`.
- Docs pages keep Docus / Nuxt UI components; they inherit the same fonts,
  colors and icons.
