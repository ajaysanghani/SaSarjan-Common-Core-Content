# SaSarjan Common Core Content

`@sasarjan/web-core` holds the shared footer, ecosystem links, `/ecosystem` introduction page,
content and styles for the seven SaSarjan websites. Each piece of content lives here once. The sites
install a pinned version, and a change reaches a site when that site upgrades and redeploys.

| Site         | Domain          |
| ------------ | --------------- |
| SaSarjan     | sasarjan.com    |
| TalentExcel  | talentexcel.com |
| 10xGrowth    | 10xgrowth.com   |
| SevaPremi    | sevapremi.com   |
| Nanha Sitara | nanhasitara.com |
| IT Vidya     | itvidya.com     |
| Incubator.in | incubator.in    |

> **Status:** the `lean` footer's banner and WhatsApp invite are **draft**. All other shared content is
> approved (the `lean` footer's heading and taglines on 2027-01-01,
> the v0.3 `/ecosystem` copy on 2026-11-29, everything else on 2026-11-24) and can ship on the
> `latest` dist-tag.
> New or reworded copy goes back to **draft** until approved again
> ([content governance](docs/CONTENT-GOVERNANCE.md)); drafts can ship on `next` only.

## What belongs here

- The shared footer, links to sister sites, shared legal and contact links
- Other text, links or images repeated across the sites
- Nothing site-specific, nothing private, and no secrets, tokens or `.env` files. **This package
  is public on npm.**

## Install

```bash
npm install @sasarjan/web-core@0.1.0 --save-exact     # or: pnpm add -E @sasarjan/web-core@0.1.0
```

Pin an exact version (`--save-exact` / `-E`). Upgrades should be deliberate pull requests, so
Vercel builds a preview of each site before it goes live.

Requirements: React 18.3 or 19, Next.js 15.5 or 16 (App Router), Node 20.9+. Next.js is not a dependency: the
components work in any React server or client renderer.

## Use it in a site

### 1. Configure the site once

```ts
// site.config.ts
import { defineSiteConfig } from "@sasarjan/web-core/config";

export const site = defineSiteConfig({
  siteId: "talentexcel", // sasarjan | talentexcel | 10xgrowth | sevapremi | nanhasitara | itvidya | incubator
  footer: {
    siteLinks: [{ heading: "TalentExcel", links: [{ label: "Log in", href: "/login" }] }],
    policyLinks: [{ label: "Privacy", href: "/privacy" }],
    launchYear: 2025,
  },
});
```

`defineSiteConfig` validates the config when the module loads, so a typo or unsafe link fails
`next build` with a readable message. Keep this import in server code. `@sasarjan/web-core/config`
contains zod, and the component entry deliberately does not.

### 2. Import the stylesheet and render the footer

```tsx
// app/layout.tsx
import Link from "next/link";
import { SharedFooter } from "@sasarjan/web-core";
import "@sasarjan/web-core/styles.css"; // once, before your own global CSS
import "./globals.css";
import { site } from "@/site.config";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SharedFooter site={site} linkComponent={Link} />
      </body>
    </html>
  );
}
```

There are three footer variants:

- **`variant="lean"`** is a complete, always white `<footer>` between two rulers in the seven brand
  colours, about 320px tall on a desktop and under one screen on a phone. It replaces the site's own footer. First your logo,
  tagline and main links, with the rest of your links folded under "More"; then "SaSarjan Family" with
  the other six logos and taglines; then the Bharat SaSarjan banner beside an invite to its WhatsApp
  community; then one closing line.

- **`variant="full"`** (default) is a complete `<footer>` landmark for a site without a footer of
  its own. It shows the brand line (SaSarjan | स सर्जन), the common introduction, "Explore the
  SaSarjan Ecosystem" with all seven initiatives (icon, name, headline; your site marked "You are
  here"), the CoCreator block (only with a `cocreator` destination), your site name and link groups,
  contact details (when configured), the closing lines, copyright and policy links.
- **`variant="band"`** is a compact ecosystem `<section>` to put inside or next to a footer the
  site already has: the brand line and tagline, the seven-initiative directory, the CoCreator button
  (only with a destination) and one closing line.

**Lean footer.** Set its links in `site.config.ts`, and pass a line the site has to show, such as a
safety or consent note, as `notice`:

```tsx
footer: {
  siteLinks: [/* all your link groups */],
  mainLinks: [{ label: "Volunteer", href: "/volunteer" }], // up to six; default: the first six of siteLinks
  contactEmail: "team@example.com",
  policyLinks: [{ label: "Privacy", href: "/privacy" }],
}

<SharedFooter site={site} variant="lean" linkComponent={Link} notice="General guidance only." />
```

The logos are inline SVG from the owner's brand kit, so there are no image requests. Render the footer
from a server component: inside a `"use client"` module the logo outlines are also sent as JavaScript.

Every block can be turned off in `site.config.ts` under `footer.sections`. `lean` uses the keys
`ecosystemIntro` (its "About the ecosystem" link), `ecosystemLinks` (the family), `cocreator`,
`siteLinks`, `contact`, `policies` and `community`. To say who the WhatsApp community is for, set
`labels.communityText`:

| Key              | Block                                                 | Default                                  |
| ---------------- | ----------------------------------------------------- | ---------------------------------------- |
| `brand`          | Brand line                                            | on                                       |
| `tagline`        | "CoCreating the Future, Together." and the mission    | same as `ecosystemIntro`                 |
| `introduction`   | The rest of the common introduction                   | `full`: as `ecosystemIntro`; `band`: off |
| `ecosystemIntro` | Site name (`full`) and the "About the ecosystem" link | on                                       |
| `ecosystemLinks` | Seven-initiative directory                            | on                                       |
| `cocreator`      | "Become a CoCreator" block (needs `cocreator.href`)   | on                                       |
| `siteLinks`      | Your links (`full`, `lean`)                           | on                                       |
| `contact`        | Contact email (`full`, `lean`)                        | on                                       |
| `policies`       | Policy links (`full`, `lean`)                         | on                                       |
| `closing`        | Closing lines (two in `full`, one in `band`)          | on                                       |
| `community`      | Bharat SaSarjan banner and WhatsApp invite (`lean`)   | on                                       |

**Condensed footer.** Pages that already show the tagline and introduction, such as `/ecosystem`,
should render `<SharedFooter condensed />`. It drops the tagline, the introduction and the "About
the ecosystem" link, so the tagline appears at most twice on the page. In the App Router, render the
footer from route layouts rather than the root layout so `/ecosystem` can pass the prop:

```tsx
// app/(site)/layout.tsx           → <SharedFooter site={site} linkComponent={Link} />
// app/ecosystem/layout.tsx        → <SharedFooter site={site} linkComponent={Link} condensed />
```

`examples/next-app` is set up this way.

### 3. Add the `/ecosystem` page

```tsx
// app/ecosystem/page.tsx   (SevaPremi: app/[locale]/ecosystem/page.tsx)
import type { Metadata } from "next";
import Link from "next/link";
import { IntroductionPage, introductionMetadata } from "@sasarjan/web-core";
import { site } from "@/site.config";

export const metadata: Metadata = {
  ...introductionMetadata, // { title, description }: plain data, no next import
  alternates: { canonical: "/ecosystem" },
};

export default function EcosystemPage() {
  return (
    <IntroductionPage site={site} linkComponent={Link}>
      {/* optional site-specific section */}
    </IntroductionPage>
  );
}
```

The page has eight parts, in this order: the hero (the page's only `<h1>`, what SaSarjan means,
the description, "Learn. Earn. Lead. Contribute. CoCreate.", "Explore Our Ecosystem" and "Become a
CoCreator") with an "On this page" table of contents; the vision with the four development dimensions
and the initiatives contributing to each; the seven initiative cards; the CoCreation approach; the
top-down/bottom-up systems diagram; an illustrative journey; the participation pathways; and the
closing lines. Every section is labelled by its `<h2>`, and every id is `swc-` prefixed
(`#swc-initiatives` is the initiatives section, `#swc-initiative-talentexcel` a card).

- **Become a CoCreator** links to `cocreator` from your site config, in the hero and at the end of
  the pathways. Each pathway's action ("Join as a volunteer", …) links there too, with
  `?interest=<id>` added (ids from `participationInterests`), so a join form can preselect it. With no
  `cocreator` set, all of these are hidden; the pathways still show their initiative links.
- **Your CTAs** (`introduction.ctas`, or the `ctas` prop) and **your `children`** render together
  after the pathways, before the closing lines.
- **The initiative cards** always list all seven initiatives and mark yours "You are here".
  `ecosystem.overrides` and `ecosystem.openInNewTab` apply to them. Each shows its headline, one line
  on who it serves (`content.initiativeAudiences`), its dimension tags (`EcosystemSite.dimensions`)
  and three focus areas; the rest collapse into a native `<details>`, so no JavaScript is needed.
- **Translated content in the 0.1 shape.** If you pass `content` without `hero`, the page renders
  the 0.1 layout (title, three sections, directory grid, your CTAs) exactly as before. Content in the
  0.2 shape still renders; sections without a `navLabel` are left out of the table of contents.
- **Tagline.** Pair the page with `<SharedFooter condensed />` (see above): the tagline pair then
  appears once on the page, in the closing lines, and not in the footer.
- **Sticky header?** Set `--swc-scroll-margin` to its height plus a little room, so the table of
  contents and "Explore Our Ecosystem" don't scroll a heading under it.
- **A join form** can use `participationInterests` (`{ id, label }[]`, the nine interests) for its
  options, so the pathway links and the form agree.

`introductionContent.title` and `.lead[0]` still work as a metadata title and description if you
already use them.

## Components

| Export             | What it renders                                                            |
| ------------------ | -------------------------------------------------------------------------- |
| `SharedFooter`     | `lean` or `full` footer landmark, or `band` ecosystem section              |
| `EcosystemLinks`   | `<nav>` of the seven sites: `grid`, `list`, `inline` or `directory` layout |
| `EcosystemIcon`    | An initiative's decorative inline SVG icon (`icon` key from the directory) |
| `DimensionIcon`    | A development dimension's decorative inline SVG icon (`dimension` key)     |
| `IntroductionPage` | `/ecosystem` page body: the eight sections, your CTAs and your content     |
| `SharedPageLayout` | Optional title, intro, sections and CTA scaffold                           |
| `SafeLink`         | A link that renders only allowlisted hrefs                                 |

All components are server-compatible. They use no hooks, no `"use client"`, no browser APIs and
no Next.js imports, and ship no JavaScript to the browser unless you render them inside a client
component. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

Links: sister sites open in the same tab by default (`ecosystem.openInNewTab` changes that). Only
`/paths`, `#anchors`, `https:` URLs, `mailto:` and `tel:` are rendered as links. Anything else,
such as `javascript:`, `data:` or `http:`, is rendered as plain text and rejected by `defineSiteConfig`.

## Styling

The stylesheet uses only `.swc-`-prefixed class selectors. It doesn't use resets, element selectors, `:root` or
`@layer`, so it works alongside Tailwind v3, Tailwind v4 and plain global CSS. Fonts and text
colour inherit from the site. Brand it with tokens:

```css
:root {
  --swc-accent: #2b2d7c;
}
.swc-footer {
  --swc-footer-bg: #12352a;
  --swc-footer-text: #fff;
  --swc-footer-muted: #d3e2dc;
}
```

The full token list is at the top of [`src/styles/shared.css`](src/styles/shared.css).

The footer's directory, icons, badge and CoCreator button take their colours from the footer text
by default, so they keep their contrast on light and dark footers without extra tokens. Tokens added
in 0.2, all optional:

| Token                                                                     | Used for                                                   | Default                                    |
| ------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| `--swc-hover-bg`                                                          | Directory hover and current-site background                | `rgb(127 127 127 / .1)`                    |
| `--swc-icon-bg`, `--swc-icon-color`                                       | Initiative icon tile and stroke                            | `rgb(127 127 127 / .14)`, text colour      |
| `--swc-badge-bg`, `--swc-badge-text`                                      | "You are here" badge in the directory                      | transparent, text colour                   |
| `--swc-footer-focus`                                                      | Focus outline inside the footer                            | `--swc-focus` if set, else the text colour |
| `--swc-footer-card-bg`                                                    | CoCreator block background                                 | `rgb(127 127 127 / .06)`                   |
| `--swc-footer-cta-bg`, `--swc-footer-cta-text`, `--swc-footer-cta-border` | "Become a CoCreator" button (an outline button by default) | transparent, text colour, text colour      |
| `--swc-tint`                                                              | `/ecosystem` hero, framework card, CoCreator panel, icons  | `--swc-accent` at 7% over the page         |
| `--swc-scroll-margin`                                                     | Space above a section reached by an in-page link           | `1.5rem`                                   |

The `lean` footer is white on every site, because its logos are drawn for white. It takes only
`--swc-max-width` and `--swc-gutter` from these tokens.

For a dark `full` or `band` footer, set the footer tokens on `.swc-footer`. If you set `--swc-focus` on `:root` for
your light pages, also set `--swc-footer-focus` there so focus stays visible:

```css
.swc-footer {
  --swc-footer-bg: transparent; /* inside your own dark footer */
  --swc-footer-text: #fff;
  --swc-footer-muted: rgb(255 255 255 / 0.75);
  --swc-border: rgb(255 255 255 / 0.15);
  --swc-footer-focus: #fff;
}
```

Light and dark come only from these tokens; the stylesheet has no `prefers-color-scheme` rules.

## Translation

Every interface string can be replaced through `labels`. Site names, descriptions and taglines can be
replaced through `ecosystem.overrides`, and the introduction copy through the `content` prop of `IntroductionPage`.

## Develop

```bash
pnpm install
pnpm verify          # typecheck, lint, format, tests (React 19 + 18), build, publint, attw, pack check
pnpm test:examples   # pack, install the tarball into examples/, next build both
pnpm check:drafts    # lists content still awaiting approval
```

Use Node 24.15 or later (`.nvmrc`); the test tooling needs it.

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Release, upgrade and rollback](docs/RELEASE.md)
- [Vercel and CI integration](docs/VERCEL-INTEGRATION.md)
- [Seven-site rollout](docs/SEVEN-SITE-ROLLOUT.md)
- [Content governance](docs/CONTENT-GOVERNANCE.md)

## License

MIT for the code. Whether the shared brand copy is also MIT-licensed is
[still to be decided](docs/CONTENT-GOVERNANCE.md#open-decisions).
