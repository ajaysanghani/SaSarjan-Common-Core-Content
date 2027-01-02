# Architecture

## Goals

- **One source of truth.** Shared footer, ecosystem directory, `/ecosystem` copy and styles live
  in this package.
- **Sync at deploy time.** A site picks up a change when it upgrades its pinned version and
  redeploys. Nothing is fetched at runtime: there is no API, CMS, database or iframe.
- **Safe for seven different stacks.** The sites vary in React version, Tailwind version, router layout and footer
  setup (see the matrix below).

## Package layout

```
src/
  index.ts                 entry "."        components, content, types (no zod)
  config.ts                entry "./config" defineSiteConfig, schemas, draft checks (zod)
  components/              SharedFooter, EcosystemLinks, IntroductionPage, SharedPageLayout, SafeLink
  content/                 messaging.ts, sites.ts, introduction.ts, footer.ts, family.ts (shared content + default
                           labels), logos.ts (the seven logos' outlines)
  config/                  types.ts (public types), schema.ts (zod schemas)
  lib/                     url.ts (href allowlist), resolve.ts (defaults, merging)
  styles/shared.css        copied to dist/styles.css → "./styles.css"
tests/                     vitest: url, config, components (jsdom), ssr (React 19 and 18)
tests/react18/             separate npm install of React 18.3 for `pnpm test:react18`
examples/next-app/         Next 16 + React 19 + Tailwind v4, App Router
examples/next15-react18/   Next 15.5 + React 18.3 + Tailwind v3, footer inside "use client"
scripts/                   build, release-gate and verification scripts
```

The build uses tsup. It produces ESM-only JavaScript, `.d.ts` files and source maps. Both entries share one chunk for
content and URL helpers. Every consumer is on Next.js 15 or later, which handles ESM natively.

## Compatibility matrix (inspected 2026-11-03)

| Site         | Next    | React   | Styling      | Notes                                |
| ------------ | ------- | ------- | ------------ | ------------------------------------ |
| SaSarjan     | 15.5.28 | 19.1.10 | plain CSS    | tokens on `:root` (`--bg`, `--text`) |
| TalentExcel  | 15.5.28 | 19.1.10 | Tailwind 3.4 |                                      |
| 10xGrowth    | 15.5.12 | 18.3.1  | Tailwind 3.4 | footer rendered from `"use client"`  |
| SevaPremi    | 15.5.27 | 19.0.0  | Tailwind 3.4 | next-intl, `app/[locale]`            |
| Nanha Sitara | 15.5.28 | 19.0.0  | plain CSS    |                                      |
| IT Vidya     | 16.4.3  | 19.3.0  | Tailwind 4   | optional static export               |
| Incubator.in | 15.5.28 | 19.1.10 | Tailwind 4.1 |                                      |

This gives `peerDependencies` of `react` and `react-dom` at `^18.3.0 || ^19.0.0`, with no dependency on
`next`. The only runtime dependency is zod 4, and only `./config` imports it.

## Server and client boundaries

The components are pure functions of their props. They use no hooks, state, effects, context,
browser APIs or `next/*` imports, and have no `"use client"` or `server-only` directive. As a result:

- In a **server component** they render to HTML and ship **no JavaScript**.
  `pnpm test:examples` checks this by searching the Next 16 example's client chunks for the
  package's class names.
- Inside a **client component**, as in 10xGrowth, they work too. That example deliberately bundles them,
  and the check expects to find them in its client chunks.
- **Static export** (IT Vidya's `output: "export"`) works because nothing depends on the request.
- **Hydration:** output depends only on props. The one time-dependent value is the copyright year
  (`new Date()`). Pass `year` if a footer is rendered in a client component and you want to rule
  out a mismatch around New Year.

zod is kept out of the component entry so a client-rendered footer doesn't pull a validation
library into the browser. `pnpm test:examples` also checks that zod is absent from client chunks.

`linkComponent` lets a site pass `next/link` for site-relative links. Links to sister sites always use
plain `<a>`, because they go to other domains.

## CSS isolation

- The stylesheet uses only `.swc-` class selectors. There are no element, `:root`, `html` or `body` selectors
  and no resets.
- It uses **no `@layer`.** Unlayered rules always beat layered ones, so Tailwind v3's base reset and the
  plain-CSS sites' global element rules (`h2 { … }`, `a { … }`) would override layered package
  styles. Unlayered single-class selectors beat element selectors on specificity, and any site
  class aimed at the same element still wins over the package.
- Tokens are `--swc-*` with defaults inside `var()` fallbacks, never declared on a class.
  A value set on any ancestor therefore reaches nested components, such as the `EcosystemLinks`
  inside `SharedFooter`. The prefix avoids collisions with sites' generic tokens like SaSarjan's `--bg`.
- Fonts and body text colour inherit from the site. The `lean` footer is the exception: its background,
  text colours and logo taglines are fixed, so the logos look the same on all seven sites.

The Next 15 example adds hostile global rules (`a { color: red }`, `h2 { font-size: 3rem }`,
`ul { list-style: square }`). The browser check confirmed none of them reach the shared components.

## Content model

Content is typed TypeScript data validated by zod schemas in tests and at release:

| Module                    | Holds                                                                                                                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `content/messaging.ts`    | messaging hierarchy (vision, mission, approach, participation), common introduction, closing line; written once and referenced by the footer and page modules                             |
| `content/sites.ts`        | the seven sites: id, name, native name, domain, canonical URL, description, headline, positioning, focus areas, category, icon key, role (`framework` for SaSarjan)                       |
| `content/introduction.ts` | `/ecosystem` copy: 0.1 fields (eyebrow, title, lead, Vision, CoCreation, initiatives) plus the optional 0.2 sections (hero, systems diagram, participation, CoCreator, closing) and `seo` |
| `content/footer.ts`       | ecosystem blurb, contact, copyright holder, policy links, brand line, CoCreator block, closing lines, default labels                                                                      |
| `content/family.ts`       | the lean footer's heading, sub-line and the seven taglines, in the brand sheet's order                                                                                                    |
| `content/community.ts`    | the lean footer's banner with its link, and the WhatsApp invite with its link                                                                                                             |
| `content/logos.ts`        | outlines and colours of the seven logos, from the owner's brand kit; not text, so no `status`                                                                                             |
| site `site.config.ts`     | per-site config, validated by `defineSiteConfig`, including the optional CoCreator destination (`cocreator`)                                                                              |

Every content module has `status: "draft" | "approved"`. `pnpm check:drafts` fails while
anything is draft, and the release workflow runs it for `latest` releases.

New fields are optional, so content in the 0.1 shape (for example a site's own translated
`content`) still typechecks and validates. Copy is never repeated across modules: `footer.ts` and
`introduction.ts` reference the strings in `messaging.ts` (and the brand line references the
SaSarjan entry in `sites.ts`), so a wording change is made in one place. Labels are not content and
have no `status`; every visible interface string, including the 0.2 ones, can be overridden through
`SiteConfig.labels`.

## Security

- **Href allowlist** (`lib/url.ts`): site-relative paths, `#anchors`, `https:` without credentials,
  `mailto:` and `tel:`. Rejected: `javascript:`, `data:`, `vbscript:`, `http:`, `//host`, `/\host`,
  control characters and whitespace. Unsafe values are rejected by `defineSiteConfig` at build time
  and rendered as plain text by `SafeLink` at render time.
- External links opened in a new tab get `rel="noopener noreferrer"` and screen-reader text.
- `scripts/check-pack.mjs` refuses to publish sources, tests, examples, `.env*`, `.npmrc`, keys
  or tarballs.
- Publishing uses npm trusted publishing (OIDC), so no npm token is stored anywhere.

## Accessibility

- Landmarks: the `full` and `lean` footers are a `<footer>` (contentinfo), and `band` is a labelled
  `<section>`, which avoids a second contentinfo. Directories and link groups are labelled `<nav>` elements.
- The current site is marked `aria-current="true"` with a visible "You are here" badge.
- Initiative icons are inline SVGs with `aria-hidden="true"` and `focusable="false"`; the name is always
  next to them. The brand line marks the Devanagari name with `lang="hi"`.
- In the `lean` footer each logo is decorative SVG with the site's name as screen-reader text, and the tagline
  is real text. "More" is a native `<details>`, so it works with a keyboard and without JavaScript.
- The footer's CoCreator block is a plain `<div>` with an `<h2>`, not a `<section>`, so `full` has exactly
  one landmark of its own (contentinfo) and `band` one (region), plus labelled `<nav>`s.
- `IntroductionPage` and `SharedPageLayout` render one `<h1>`, and each section is labelled by its `<h2>`.
  A labelled "On this page" `<nav>` lists the sections. The illustrative journey is an ordered list
  named by its visible "Illustrative example" label; its step numbers are CSS counters.
  The `/ecosystem` systems diagram is built from headings and ordered lists (National → State →
  District, Village → Ward → Taluka → Block), so it reads in order without its visual layout. Its arrows
  and the cards' disclosure chevrons are CSS borders, not text, so nothing extra is read aloud.
- Links have visible focus outlines (`--swc-focus`) and buttons have a 44px minimum height. Layouts reflow down to 320px with no
  horizontal scroll (checked at 375px).
- Default colours meet WCAG AA contrast on white: text #1c1d21, muted #4b5060, accent #8a1f5c.
  If you override tokens, check your own contrast.
- Inside the footer, the directory hover, icon tile, badge, CoCreator button and focus outline
  derive from the footer text colour (`currentColor` and translucent greys), so a site that sets only
  the footer text, muted and background tokens for a dark footer keeps the same contrast. There are no
  `prefers-color-scheme` rules: light and dark come from the host's tokens.
