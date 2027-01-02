import type { ComponentType, ReactNode } from "react";

/**
 * Every piece of shared content carries a status. `draft` content renders normally but blocks a
 * release (`pnpm check:drafts`) until someone approves it and flips it to `approved`.
 */
export type ContentStatus = "approved" | "draft";

export type SiteId =
  "sasarjan" | "talentexcel" | "10xgrowth" | "sevapremi" | "nanhasitara" | "itvidya" | "incubator";

/** SaSarjan is the overarching CoCreation framework; the other six are initiatives within it. */
export type EcosystemRole = "framework" | "initiative";

/**
 * The four dimensions of Collective Prosperity: Human Potential Development, Organisation Potential
 * Development, Community Potential Development and Nature Regeneration.
 */
export type DevelopmentDimension = "human" | "organisation" | "community" | "nature";

/** Key of the package's inline icon for an initiative. */
export type EcosystemIconKey =
  "framework" | "talent" | "growth" | "community" | "learning" | "startup" | "children";

export interface EcosystemSite {
  id: SiteId;
  name: string;
  /** Name in its own script, e.g. `स सर्जन`. Render it with `lang={nativeNameLang}`. */
  nativeName?: string;
  /** BCP 47 language tag of `nativeName`, e.g. `hi`. */
  nativeNameLang?: string;
  /** Bare domain shown to readers, e.g. `talentexcel.com`. */
  domain: string;
  /** Canonical absolute https URL of the site's home page. */
  url: string;
  /** One-line description shown in the ecosystem directory: the first sentence of `positioning`. */
  description: string;
  /** Short line for the footer directory and the initiative card, e.g. "Learn and Earn." */
  headline?: string;
  /** Card body: what the initiative does and for whom. */
  positioning?: string;
  /** The card's list of focus areas. */
  focusAreas?: string[];
  /** Small label on the card, e.g. "Startup ecosystem". */
  category?: string;
  icon?: EcosystemIconKey;
  /** The development dimensions the initiative contributes to, shown as tags on its card. */
  dimensions?: DevelopmentDimension[];
  /** Defaults to `initiative`. At most one site, SaSarjan, is the `framework`. */
  role?: EcosystemRole;
  status: ContentStatus;
}

/** Text of an ecosystem site that a website may replace, e.g. with a translation. */
export interface EcosystemSiteOverride {
  name?: string;
  description?: string;
  headline?: string;
  positioning?: string;
  focusAreas?: string[];
  category?: string;
  /** The line under the site's logo in the lean footer. */
  tagline?: string;
}

/**
 * The ecosystem's messaging hierarchy and common introduction. Written once, in
 * `content/messaging.ts`, and used by both the footer and the `/ecosystem` page.
 */
export interface EcosystemMessaging {
  status: ContentStatus;
  hierarchy: {
    /** "Collective Prosperity." */
    vision: string;
    /** "Solve the Unsolved. Advance Collective Prosperity." */
    mission: string;
    /** "CoCreating the Future, Together." */
    approach: string;
    /** "Learn. Earn. Lead. Contribute. CoCreate." */
    participation: string;
  };
  /**
   * The common introduction. Rendered in full as `hierarchy.approach`, `hierarchy.mission`,
   * `introduction.body`, `hierarchy.participation`, `introduction.summary`.
   */
  introduction: {
    /** "We unite youth, professionals, …" */
    body: string;
    /** "Seven interconnected initiatives. One shared vision. Countless possibilities." */
    summary: string;
  };
  /** "SaSarjan – CoCreating Collective Prosperity." Closes both the footer and the page. */
  closingLine: string;
}

export interface LinkItem {
  label: string;
  /** Site-relative path (`/privacy`), `#anchor`, absolute `https:` URL, `mailto:` or `tel:`. */
  href: string;
}

export interface LinkGroup {
  heading: string;
  links: LinkItem[];
}

/** Like `LinkItem`, with an optional label. */
export interface CoCreatorLink {
  /** Site-relative path, `#anchor`, absolute `https:` URL, `mailto:` or `tel:`. */
  href: string;
  /** Defaults to `labels.becomeCoCreator`. */
  label?: string;
}

export interface Cta extends LinkItem {
  variant?: "primary" | "secondary";
}

export interface ContentItem {
  title: string;
  text?: string;
  /**
   * Marks the item as one of the four development dimensions. On `/ecosystem` the vision's items
   * then get the dimension's icon and the initiatives that contribute to it.
   */
  dimension?: DevelopmentDimension;
  /** Short form of `title`, e.g. for the dimension tags on the initiative cards. */
  shortTitle?: string;
}

export interface ContentSection {
  /** Used as the section's DOM id; keep it unique on the page. */
  id: string;
  title: string;
  paragraphs: string[];
  /** A short list shown with the section, e.g. the four dimensions of the vision. */
  items?: ContentItem[];
  /** Accessible name (or visible heading) of `items`. */
  itemsLabel?: string;
  /** Short label in the page's table of contents. Sections without one are left out of it. */
  navLabel?: string;
}

/** One tier of the systems diagram on `/ecosystem`. */
export interface SystemsTier {
  /** The initiative leading this tier. */
  siteId: SiteId;
  /** e.g. "Top-down systems redesign" */
  title: string;
  /** Ordered levels, e.g. National, State, District. */
  levels: string[];
  /** What the tier works on. */
  focus: string[];
}

export interface SystemsSection {
  id: string;
  title: string;
  paragraphs: string[];
  topDown: SystemsTier;
  bottomUp: SystemsTier;
  /** Where the two tiers meet. */
  connection: string;
  /** The other initiatives and the role each plays around the two tiers. */
  supporting: Array<{ siteId: SiteId; text: string }>;
  /** Heading of the supporting initiatives. Without it the list is labelled by the section title. */
  supportingTitle?: string;
  navLabel?: string;
}

/**
 * One audience on `/ecosystem`'s participation pathways: who they are, what they can do, the
 * initiatives that fit, and an action that links to the site's CoCreator destination.
 */
export interface ParticipationPathway {
  /** e.g. "Students and young professionals". */
  audience: string;
  /** One line on what they can explore or contribute. */
  text: string;
  /** The initiatives that fit, linked to their websites. */
  siteIds: SiteId[];
  /** Text of the link to `SiteConfig.cocreator`, e.g. "Join as a learner". Hidden when that is unset. */
  action: string;
  /**
   * An `id` from `participationInterests`. Appended to the CoCreator link as `?interest=<id>`, so a
   * join form can preselect it.
   */
  interest?: string;
}

/** A participation interest of the "Join the Ecosystem" form, e.g. `{ id: "mentor", label: "Mentor or Trainer" }`. */
export interface ParticipationInterest {
  id: string;
  label: string;
}

/**
 * An illustrative journey through the initiatives. Step text may name initiatives as `{siteId}`,
 * e.g. `"… explores {incubator}."`; each is rendered as the initiative's name, linked to its card.
 */
export interface JourneySection {
  id: string;
  title: string;
  paragraphs: string[];
  /** Visible marker that the journey is an example, e.g. "Illustrative example". */
  label: string;
  steps: string[];
  navLabel?: string;
}

export interface CoCreatorSection {
  id: string;
  title: string;
  paragraphs: string[];
  /** One card per audience. When set, replaces the `audiences` and `pathways` lists. */
  participationPathways?: ParticipationPathway[];
  audiencesHeading?: string;
  /** Who can take part (0.2 layout, without `participationPathways`). */
  audiences?: string[];
  pathwaysHeading?: string;
  /** Ways to take part (0.2 layout, without `participationPathways`). */
  pathways?: string[];
  navLabel?: string;
}

/** Title and description for the `/ecosystem` page's `<title>` and meta description. */
export interface IntroductionMetadata {
  title: string;
  description: string;
}

/**
 * Copy for the `/ecosystem` page. The required fields are the 0.1 shape and are enough to render
 * the page; the optional ones add the sections of the 0.2 page. In page order:
 *
 * 1. `hero` (with `lead` as its body) · 2. `vision` · 3. `initiatives` (cards from the ecosystem
 * directory) · 4. `cocreation` · 5. `systems` · 6. `journey` (or `participation`) · 7. `cocreator`
 * · 8. `closing`. Sections with a `navLabel` are listed in a table of contents under the hero.
 */
export interface IntroductionContent {
  status: ContentStatus;
  eyebrow: string;
  /** The page's `<h1>` in the 0.1 layout. Also suitable as a metadata title. */
  title: string;
  /** Introductory paragraphs. `lead[0]` is suitable as a metadata description. */
  lead: string[];
  vision: ContentSection;
  cocreation: ContentSection;
  initiatives: ContentSection;
  hero?: {
    /** `{nativeName}` is replaced by SaSarjan's native name, marked up with its `lang`. */
    eyebrow: string;
    subline?: string;
    /** The hero's prominent line: the page's `<h1>`. */
    headline: string;
    /** A line after `lead`, e.g. "Learn. Earn. Lead. Contribute. CoCreate." */
    supportingLine?: string;
  };
  /** One line per initiative on who it serves, shown on its card in place of `positioning`. */
  initiativeAudiences?: Partial<Record<SiteId, string>>;
  systems?: SystemsSection;
  /** Illustrative journey. Shown in place of `participation` when both are set. */
  journey?: JourneySection;
  participation?: ContentSection;
  cocreator?: CoCreatorSection;
  /** Closing lines at the end of the page. */
  closing?: { id: string; lines: string[] };
  /** SEO title and description for the page; `introductionMetadata` exports the shared one. */
  seo?: IntroductionMetadata;
}

export interface FooterContent {
  status: ContentStatus;
  /** Short statement about the ecosystem shown in footers. */
  ecosystemBlurb: string;
  /** Shared contact email. `null` until an address is approved for ecosystem-wide use. */
  contactEmail: string | null;
  /** Legal name for the copyright line. `null` falls back to each site's own name. */
  copyrightHolder: string | null;
  /** Policy links shared by every site. Empty until approved; sites can supply their own. */
  policyLinks: LinkItem[];
  /** Brand line, e.g. "SaSarjan | स सर्जन". Render `nativeName` with `lang={nativeNameLang}`. */
  brand?: { name: string; nativeName?: string; nativeNameLang?: string };
  /** "Become a CoCreator" block. Its link is `SiteConfig.cocreator`; hidden when that is unset. */
  cocreator?: { heading: string; body: string };
  /** Closing lines above the copyright. */
  closing?: string[];
}

/** Copy of the lean footer's row of logos. */
export interface FamilyContent {
  status: ContentStatus;
  /** "SaSarjan Family" */
  heading: string;
  /** "Co-creating collective prosperity" */
  tagline: string;
  /** The seven sites in display order, each with the line under its logo. */
  members: Array<{ siteId: SiteId; tagline: string }>;
}

/** Copy of the lean footer's banner and the WhatsApp community invite beside it. */
export interface CommunityContent {
  status: ContentStatus;
  /** "Bharat SaSarjan" */
  heading: string;
  /** "Together, let us solve the unsolved problems" */
  tagline: string;
  /** The Bharat SaSarjan page that the banner opens. */
  href: string;
  invite: {
    heading: string;
    /** One short line on who it is for or what happens there. */
    text: string;
    /** Text of the button. */
    action: string;
    /** The community's invite link. */
    href: string;
  };
}

/** Every user-visible string the components render that is not content. Override for translation. */
export interface Labels {
  ecosystemNav: string;
  ecosystemHeading: string;
  currentSite: string;
  opensInNewTab: string;
  aboutEcosystem: string;
  contactHeading: string;
  policiesNav: string;
  /** `{years}` and `{holder}` are replaced. */
  copyright: string;
  /** Heading of the footer's initiative directory. */
  directoryHeading?: string;
  /** Link on each initiative card. */
  exploreWebsite?: string;
  /** Hero link to the initiatives section. */
  exploreInitiatives?: string;
  /** Default text of the CoCreator link. */
  becomeCoCreator?: string;
  /** Accessible name of an initiative's focus-area list. */
  focusAreas?: string;
  /** Badge marking SaSarjan as the overarching framework. */
  frameworkBadge?: string;
  /** Summary of an initiative card's collapsed focus areas. `{count}` is replaced. */
  moreFocusAreas?: string;
  /** Accessible name of the page's table of contents. */
  onThisPage?: string;
  /** Accessible name of an initiative card's dimension tags. */
  dimensionTags?: string;
  /** Heading of the initiatives that contribute to a development dimension. */
  contributingInitiatives?: string;
  /** Shown for a dimension that no initiative besides the framework works on yet. */
  noDedicatedInitiative?: string;
  /** Heading of a participation pathway's initiative links. */
  pathwayInitiatives?: string;
  /** Heading of the lean footer's row of logos. */
  familyHeading?: string;
  /** The line beside `familyHeading`. */
  familyTagline?: string;
  /** Button that unfolds the rest of the site's links in the lean footer. */
  more?: string;
  /** Heading of the lean footer's banner. */
  bannerHeading?: string;
  /** The line under `bannerHeading`. */
  bannerTagline?: string;
  /** Heading of the WhatsApp invite beside the banner. */
  communityHeading?: string;
  /** The line under `communityHeading`. Say who the community is for when your readers need to know. */
  communityText?: string;
  /** Button of the WhatsApp invite. `communityHeading` is read aloud after it. */
  communityAction?: string;
}

export type FooterVariant = "full" | "band" | "lean";

/**
 * Turns footer blocks on or off. Every key is optional; unset keys use the defaults below.
 * Blocks that have nothing to show (no CoCreator destination, no link groups) stay hidden either way.
 *
 * `lean` has no brand line, tagline pair, introduction or closing lines, so it ignores those keys.
 */
export interface FooterSections {
  /** The ecosystem lead: the site's name in `full`, and the "About the ecosystem" link. Default on. */
  ecosystemIntro?: boolean;
  /** The seven-initiative directory. Default on. */
  ecosystemLinks?: boolean;
  /** The site's own links (`full` and `lean`). Default on. */
  siteLinks?: boolean;
  /** The contact email (`full` and `lean`). Default on. */
  contact?: boolean;
  /** The policy links (`full` and `lean`). Default on. */
  policies?: boolean;
  /** The brand line, "SaSarjan | स सर्जन". Default on. */
  brand?: boolean;
  /** The tagline pair ("CoCreating the Future, Together." and the mission). Defaults to `ecosystemIntro`. */
  tagline?: boolean;
  /**
   * The rest of the common introduction (the paragraph, the participation line and the summary).
   * Defaults to `ecosystemIntro` in `full` and to off in `band`.
   */
  introduction?: boolean;
  /** The "Become a CoCreator" block. Default on, but shown only when `SiteConfig.cocreator` is set. */
  cocreator?: boolean;
  /** The closing lines: both in `full`, one in `band`. Default on. */
  closing?: boolean;
  /** The Bharat SaSarjan banner and WhatsApp invite (`lean`). Default on. */
  community?: boolean;
}

/**
 * Per-site configuration, written once in each website (usually `site.config.ts`) and passed to
 * the components. Validate it with `defineSiteConfig` from `@sasarjan/web-core/config`.
 */
export interface SiteConfig {
  siteId: SiteId;
  /** Overrides the site name from the shared directory, e.g. for a provisional brand name. */
  siteName?: string;
  /** Where the shared introduction page lives on this site. Defaults to `/ecosystem`. */
  ecosystemPath?: string;
  /** Where "Become a CoCreator" links to. Unset hides the CoCreator call to action everywhere. */
  cocreator?: CoCreatorLink;
  footer?: {
    sections?: FooterSections;
    /** The site's own footer columns. `full` shows them all; `lean` folds them under "More". */
    siteLinks?: LinkGroup[];
    /**
     * Up to six links beside the site's logo in the `lean` variant. Defaults to the first six of
     * `siteLinks`. A link shown here is not repeated under "More".
     */
    mainLinks?: LinkItem[];
    /** Replaces the shared policy links. */
    policyLinks?: LinkItem[];
    /** Replaces the shared contact email; `null` hides it. */
    contactEmail?: string | null;
    copyrightHolder?: string;
    /** First year of the copyright range, e.g. 2024 renders `2024–2026`. */
    launchYear?: number;
  };
  ecosystem?: {
    /** Include this site in its own ecosystem list (marked as current). Defaults to true. */
    includeCurrentSite?: boolean;
    /** Open sister sites in a new tab. Defaults to false. */
    openInNewTab?: boolean;
    /** Replace the text of sites in the directory, e.g. with a translation. */
    overrides?: Partial<Record<SiteId, EcosystemSiteOverride>>;
  };
  introduction?: {
    ctas?: Cta[];
  };
  labels?: Partial<Labels>;
}

export interface LinkComponentProps {
  href: string;
  className?: string;
  children?: ReactNode;
  "aria-current"?: "page" | "true";
}

/**
 * A component such as `next/link` used for site-relative links. Plain `<a>` is used otherwise.
 * Typed as a call signature rather than `ComponentType` because React 18's types add `propTypes`,
 * which makes `next/link` unassignable under `@types/react@18` (as used by 10xGrowth).
 */
export type LinkComponent = ((props: LinkComponentProps) => ReactNode) | ComponentType<LinkComponentProps>;
