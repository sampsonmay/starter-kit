# CLAUDE.md: Umbraco starter kit (front end)

This repo is the front-end layer of an Umbraco site: SCSS and vanilla JS built with webpack, plus the master layout.
Razor views and partials are created by the backend developer; front end supplies the markup pattern, styles and scripts.
Designs come from Figma through the Figma MCP. Content fields come from the Figma component properties, which the backend developer turns into Umbraco element types.
Read this file before writing any markup, styles or scripts.

## Golden rules

1. **Tokens only.** Never hard-code a colour, font size, spacing or radius. Use the CSS custom properties in
   the `tokens` mixin (`src/scss/settings/_tokens.scss`) and the type mixins in `src/scss/settings/_typography.scss`. If Figma uses a value with no token,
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
    index.js            -> main bundle (critical): Header, Navigation
    modules.js          -> modules bundle: lazy-imports a module when its selector is on the page
    Components/         -> reusable helpers (OffCanvas)
    Modules/            -> one file per page module, default export = init function
    Utils/              -> Animations (GSAP + ScrollTrigger)
  scss/
    main.scss           -> critical CSS (normalize, webfonts, base, layout), loaded blocking
    modules.scss        -> non-blocking CSS (components, modules, pages), loaded async
    settings/           -> _settings.scss (breakpoints, font family), _mixins.scss, _typography.scss (type mixins)
    base/               -> reset, :root tokens, sections, base, typography classes, helpers
    rte/                -> backoffice RTE stylesheets (rte-common.scss for every RTE, rte.scss etc. per RTE)
    layout/  components/  pages/
    modules/critical/       -> modules that can appear above the fold (hero, header-adjacent)
    modules/non-critical/   -> everything else
wwwroot/assets/          -> build output (never edit by hand)
wwwroot/css/              -> compiled RTE stylesheets (build output, picked on the RTE data type)
wwwroot/App_Plugins/      -> backoffice extensions: SM.BackOfficeLoader (fonts), SM.StyleSelectMenu (RTE style menu)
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
  Escape closes it, as does a click on any element with `data-oc-close` (e.g. a backdrop).
- Full-height mobile layouts use `100dvh` (no JS viewport hacks).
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
  Rich text styles live in one mixin, `rich-text` (`settings/_rich-text.scss`), used by both the front-end `.editor`
  and the backoffice RTE (`.tiptap`), so the editor preview matches the site. Change rich text styles there, not per module.

## Backoffice rich text editor (Umbraco Tiptap)

- Sources: `src/scss/rte/`. Webpack compiles each to `wwwroot/css/<name>.css`; pick them on the RTE data type
  (Stylesheets). `rte-common` goes on every RTE; add another file per RTE only when it needs extra styles.
- Scope every rule to `.tiptap` (Tiptap's content class). The stylesheets load inside the editor's shadow DOM,
  so no other prefix is needed.
- The backoffice doesn't load `main.css`, so RTE files include the `tokens` mixin themselves.
- Style menu items are defined in `wwwroot/App_Plugins/SM.StyleSelectMenu/umbraco-package.json`. A class added there
  (e.g. `intro`) must also be styled in the `rich-text` mixin so it works on the front end and in the backoffice.
- Fonts for the backoffice are registered in `wwwroot/App_Plugins/SM.BackOfficeLoader/index.js` (self-hosted by default;
  add a third-party font's `@import` or `<link>` there when a project needs one).
- Accordions: `data-accordion-group="single"` allows one open item at a time.
- Scroll-in animation: add `data-block` (animates the element's children) or `data-batch` (staggers its children).
  Items loaded later (e.g. "load more") use `data-animate-item` and `callbackAnimations(container)`.
  Animations already respect `prefers-reduced-motion`.
- Semantic HTML first: one `h1` per page, buttons for actions, links for navigation, `aria-*` on toggles
  (`aria-expanded`, `aria-controls`), and a visible focus state.

## SCSS conventions

- Write sizes in **Figma px**, output in **rem** (root font size is the browser default, never changed):
    - spacing, sizes, radii: `rem(24)` → `1.5rem`
    - type: `@include font-size(18, 23)` or `@include font-size(18, 23, -0.4)` (size, line height, letter spacing, all px)
    - inside custom properties interpolate: `--space-24: #{rem(24)};`
    - Borders, outlines and breakpoints stay in px.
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

- **Colours, spacing, radii** -> CSS custom properties inside the `tokens` mixin in `src/scss/settings/_tokens.scss`
  (`--color-<name>`, `--space-<figma px>`, `--radius-<name>`), using `#{rem(<px>)}` for sizes. The mixin is output
  on `:root` for the site and on `.tiptap` for the backoffice.
- **Type** -> fill in the empty mixins in `src/scss/settings/_typography.scss`, one per Figma text style, using the
  `font-size($size, $line-height, $letterspacing)` mixin (all in Figma px). Mobile values first, desktop values
  inside `@media screen and ($bp-md)`. Leave unused levels empty: they output nothing.
- **Font family** -> `$font` in `_settings.scss` and `critical/_webfonts.scss`, the preloads in the layout, and
  `wwwroot/App_Plugins/SM.BackOfficeLoader/index.js` for the backoffice.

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
