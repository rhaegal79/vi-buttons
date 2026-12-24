# Vi Design System

Token-bound monochrome UI components and interactive documentation synced with the Figma library.

Built with pure neutral Dark and Light semantic tokens, zero drop shadows, even number-distance spacing variables (`--space-0` to `--space-64`), concentric corner radii, and the Vi 3-rule motion contract (`220ms` enter, `140ms` exit, `cubic-bezier(0.2, 0.8, 0.2, 1)`).

## Packages

- `packages/react` - Buttons & Icon Buttons (`ViButton`, `ViIconButton`)
- `packages/vanilla` - Framework-agnostic CSS tokens & button styles (`vi-button.css`)
- `packages/vue` - Vue 3 Button component
- `packages/svelte` - Svelte Button component
- `packages/tailwind` - Tailwind Button component
- `packages/framer` - Framer Button component
- `packages/button-groups` - Standard, Toggle (Segmented), Multi-Select, and Pagination groups
- `packages/badges` - Badges & Badge Groups with semantic tone tokens
- `packages/inputs` - Single-line Inputs, Search, Password, OTP Verification Code (`ViOtpInput`), and Textarea (`ViTextarea`)
- `packages/selection` - Checkboxes (with indeterminate state), Radios, Radio Groups, and selectable Option Cards
- `packages/toggles` - Binary switch controls in Filled and Outline styles (`sm 32x18`, `md 40x22`, `lg 48x26`)
- `packages/dropdowns` - Action menus, Select, Radio single-select, Checkbox multi-select, search filtering, and nested submenus
- `packages/breadcrumbs` - Hierarchical trails (`Text`, `Subtle`, `Contained`) with chevron/slash separators and collapsible overflow menus
- `packages/motion.ts` - Shared Framer Motion easing, duration, and `+40ms` stagger presets

## Links

- **Figma Library:** [TC | Design System](https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System)
- **Icons Library:** [rhaegal79/vi-icons](https://github.com/rhaegal79/vi-icons)
- **Website:** [itsarsham.com](https://itsarsham.com)

## Development

```bash
npm install
npm run dev
npm run build
```

Crafted by Arsham. All rights reserved.
