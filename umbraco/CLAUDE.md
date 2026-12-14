# CLAUDE.md: Umbraco starter kit (front end)

This repo is the front-end layer of an Umbraco site: SCSS and vanilla JS built with webpack, plus the master layout.
Razor views and partials are created by the backend developer; front end supplies the markup pattern, styles and scripts.
Designs come from Figma through the Figma MCP. Content fields come from the Figma component properties, which the backend developer turns into Umbraco element types.
Read this file before writing any markup, styles or scripts.

## Golden rules

1. **Tokens only.** Never hard-code a colour, font size, spacing or radius. Use the CSS custom properties in
   `src/scss/base/_tokens.scss` and the type mixins in `src/scss/settings/_typography.scss`. If Figma uses a value with no token,
   stop and list it. Don't invent one.
2. **Fields come from the Figma component properties.** Text properties are content fields, booleans (`Show Eyebrow`)
   are optional fields, and variants (`Background`, `Layout`) are editor settings. If some text in the design isn't a
   property, or a property's purpose is unclear, list it and ask. Don't guess a field name.
3. **Match the existing patterns** in this repo (below) rather than introducing new libraries, frameworks or folder structures.
4. **Ask before changing** `webpack.config.js`, `package.json`, `_base.scss` or `MasterLayout.cshtml`.

## Project structure

```
src/
  js/
    index.js            -> main bundle (critical): Header, Navigation, --vh
    modules.js          -> modules bundle: lazy-imports a module when its selector is on the page
    Components/         -> reusable helpers (OffCanvas)
    Modules/            -> one file per page module, default export = init function
    Utils/              -> Animations (GSAP + ScrollTrigger)
  scss/
    main.scss           -> critical CSS (normalize, webfonts, base, layout), loaded blocking
    modules.scss        -> non-blocking CSS (components, modules, pages), loaded async
    settings/           -> _settings.scss (breakpoints, font family), _mixins.scss, _typography.scss (type mixins)
    base/               -> _tokens.scss (CSS custom properties from Figma), base, typography classes, helpers
    layout/  components/  pages/
    modules/critical/       -> modules that can appear above the fold (hero, header-adjacent)
    modules/non-critical/   -> everything else
wwwroot/assets/          -> build output (never edit by hand)
wwwroot/css/rte.scss     -> styles for the Umbraco rich text editor (umb_name comments)
MasterLayout.cshtml      -> the site layout (Razor: @RenderBody, ~/ paths, asp-append-version)
```

Every SCSS folder has an `index.scss` that `@forward`s its partials. New partials must be added there.
Every partial starts with `@use "../settings" as *;` (adjust depth).

## Adding a module

For a module called e.g. **Copy & Media** (`copyMedia` in Umbraco):

1. **Markup pattern** → the module's HTML structure (BEM classes, data-attribute hooks, which elements are optional and
   which variant settings become modifier classes) for the backend developer to put in the Razor partial. Only write
   or edit `.cshtml` files when explicitly asked.
2. **SCSS** → `src/scss/modules/non-critical/_copy-media.scss` (or `critical/` if it can be the first module on a page),
   forwarded in that folder's `index.scss`.
3. **JS** (only if interactive) → `src/js/Modules/CopyMedia.js` with `export default () => { ... }`, then register it in
   `src/js/modules.js`:
   ```js
   '[data-copy-media]': () => import('./Modules/CopyMedia'),
   ```
4. Run `npm run build` and fix any errors.

## Markup conventions

- BEM-style classes: block `copy-media`, element `copy-media__title`, modifier `copy-media--deep-orange`.
- State classes: `is-active`, `is-open`, `is-disabled`.
- JS hooks are **data attributes**, never classes: `data-accordion-toggle`, `data-copy-media`.
- Off-canvas UI toggles a `oc-<name>` class on `<body>` through `OffCanvas()` in `Components/OffCanvas.js`.
- Every module's outer element is `<section class="section <module>" data-bg="<name>">`.
    - `.section` owns vertical spacing (`var(--module-space)`); `.section--flush` removes it (e.g. full-bleed heroes).
    - `data-bg` owns colours: `--section-bg`, `--section-fg` and, where defined, `--section-surface` (cards, rows and
      panels inside the section). Names and values come from `$backgrounds` in `_settings.scss`.
    - Two `.section`s with the same `data-bg` in a row collapse the gap automatically.
    - Don't add module padding or background colours yourself. Inside a module use `var(--section-fg)` and
      `var(--section-surface)` rather than fixed colours. New backgrounds go in the `$backgrounds` map.
- Content containers use `.container`.
- Images use the ratio helpers: `<div class="media media--4-3"><img ...></div>`. Pick the ratio from the Figma layer
  name (`Image — 4:3`).
- Rich text from the CMS (or anything that should get rich text styling) goes inside `<div class="editor">`.
  `.editor` styles headings via the type mixins, plus lists, links, tables, blockquotes and embeds. Extend it in
  `modules/non-critical/_editor.scss` rather than styling rich text per module.
- Accordions: `data-accordion-group="single"` allows one open item at a time.
- Scroll-in animation: add `data-block` (animates the element's children) or `data-batch` (staggers its children).
  Animations already respect `prefers-reduced-motion`.
- Semantic HTML first: one `h1` per page, buttons for actions, links for navigation, `aria-*` on toggles
  (`aria-expanded`, `aria-controls`), and a visible focus state.

## SCSS conventions

- `html { font-size: 62.5% }`, so **1rem = 10px**. Figma 24px = `2.4rem`.
- Breakpoints from `_settings.scss`, mobile first: `@media screen and ($bp-md) { ... }`.
  `$bp-sm` 480, `$bp-md` 768, `$bp-lg` 1024, `$bp-xl` 1300, `$bp-max` 1600.
- Type: use the mixins in `settings/_typography.scss` (`@include display-large;`) in module SCSS, or the matching classes
  in markup (`<h2 class="display-small">`). Never set font sizes by hand. The class names follow the Figma text style,
  not the heading level: Display L/M/S -> `display-large/medium/small`, and the same for Headline, Body and Label.
- Variant backgrounds: set `--block-bg` / `--block-fg` in the modifier and use them in the block. Don't duplicate rules per colour.
- Property order: alphabetical (matches existing files). Nest no deeper than 3 levels.
- Comments are minimal section labels only, e.g. `// Lists`. No explanatory comment blocks.
- Separate custom properties from regular declarations with a blank line, custom properties first.

## Working with Figma (MCP)

- Start from the **component set or section link** the developer gives you, not the whole page.
- Use `get_design_context` for structure, `get_variable_defs` for tokens and `get_screenshot` to compare.
- Figma layer names map to class elements: `Content` → `__content`, `Heading` → `__heading`, `CTAs` → `__ctas`.
- Figma variants map to modifiers: `Background=Deep Orange` → `--deep-orange`, `Layout=Copy Right` → `--copy-right`.
- Boolean properties (`Show Eyebrow`) mean optional fields: render them only when the field has a value.
- Read the component description. It holds breakpoints, states and one-off values.
- Desktop designs are 1440 wide and mobile designs 375 wide. Build mobile first, then layer on the desktop changes.
- Figma's generated code (React/Tailwind) is a **reference only**. Always rewrite it into this repo's Razor + SCSS conventions.

## Tokens (filled in at project start)

The starter kit ships with **no colours or sizes**: they are added per project from the Figma Foundations page.

- **Colours, spacing, radii** -> CSS custom properties in `src/scss/base/_tokens.scss`
  (`--color-<name>`, `--space-<figma px>`, `--radius-<name>`). Convert px to rem (÷10).
- **Type** -> fill in the empty mixins in `src/scss/settings/_typography.scss`, one per Figma text style, using the
  `font-size($size, $line-height, $letterspacing)` mixin (all in Figma px). Mobile values first, desktop values
  inside `@media screen and ($bp-md)`. Leave unused levels empty: they output nothing.
- **Font family** -> `$font` in `_settings.scss` and `critical/_webfonts.scss`, plus the preloads in the layout.

Never put token values directly in module files.

## Commands

- `npm run watch`: development build with watch
- `npm run build`: production build (minified) to `wwwroot/assets`

## Known issues (fix when touching these files)

- Font preloads in `MasterLayout.cshtml` use a `FONTNAME` placeholder: set them per project.
- The Accordion and Video markup in `MasterLayout.cshtml` is test markup only; the real markup lives in the backend's partials.

## Before you finish

- No raw hex, px font sizes or magic numbers in module SCSS
- New partials forwarded, new JS modules registered
- Checked at 375, 768, 1024 and 1440 against the Figma screenshots
- Keyboard and focus work; images have alt text from the CMS
- `npm run build` passes
