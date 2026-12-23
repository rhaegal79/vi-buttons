# Vi Buttons

Production-grade button & icon-button component system built on **Apple Human Interface Guidelines** hit-target and hierarchy rules. Synced to semantic Light/Dark tokens and a global `--vi-radius-default` variable.

## Included Frontend Packages

| Framework | Path |
| --- | --- |
| **React / TypeScript** | `packages/react/ViButton.tsx` |
| **Vue 3 (SFC)** | `packages/vue/ViButton.vue` |
| **Svelte 5** | `packages/svelte/ViButton.svelte` |
| **Vanilla HTML + CSS** | `packages/vanilla/vi-button.css` |
| **Tailwind CSS** | `packages/tailwind/ViButton.tsx` |
| **Framer Code Component** | `packages/framer/ViButton.tsx` |

## Base Matrix
- **6 Styles:** `primary`, `secondary`, `outline`, `ghost`, `destructive`, `glass`
- **4 Sizes:** `sm` (32px), `md` (40px), `lg` (44px Apple HIG mobile tap target), `xl` (48px)
- **States:** `default`, `hover` (160ms), `pressed` (110ms), `focus` (2px ring), `disabled`, `loading`
- **Companion:** `ViIconButton` (1:1 square `sm` 32px, `md` 40px, `lg` 44px)

## Local Development

```bash
npm install
npm run dev
```
