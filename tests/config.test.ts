import { describe, expect, it } from "vitest";
import {
  SiteConfigError,
  defineSiteConfig,
  ecosystemSitesSchema,
  familyContentSchema,
  findDraftContent,
  validateSharedContent,
} from "../src/config";
import { familyContent } from "../src/content/family";
import { ecosystemSites } from "../src/content/sites";
import type { SiteConfig } from "../src/config/types";

describe("defineSiteConfig", () => {
  it("returns a valid config unchanged", () => {
    const config = {
      siteId: "talentexcel",
      footer: {
        siteLinks: [{ heading: "TalentExcel", links: [{ label: "Login", href: "/login" }] }],
        policyLinks: [{ label: "Privacy", href: "/privacy" }],
        contactEmail: "hello@example.com",
        launchYear: 2024,
      },
      ecosystem: { openInNewTab: true, overrides: { sevapremi: { name: "सेवाप्रेमी" } } },
      introduction: { ctas: [{ label: "Join", href: "https://talentexcel.com/login", variant: "primary" }] },
      labels: { currentSite: "Current site" },
    } satisfies SiteConfig;

    expect(defineSiteConfig(config)).toBe(config);
  });

  it("accepts every footer section key, old and new", () => {
    const config = {
      siteId: "itvidya",
      footer: {
        sections: {
          ecosystemIntro: true,
          ecosystemLinks: true,
          siteLinks: false,
          contact: false,
          policies: true,
          brand: true,
          tagline: false,
          introduction: true,
          cocreator: false,
          closing: true,
        },
      },
    } satisfies SiteConfig;
    expect(defineSiteConfig(config)).toBe(config);
    expect(() =>
      defineSiteConfig({
        siteId: "itvidya",
        footer: { sections: { taglines: true } },
      } as unknown as SiteConfig),
    ).toThrow(SiteConfigError);
  });

  it("rejects an unknown site id", () => {
    expect(() => defineSiteConfig({ siteId: "example" } as unknown as SiteConfig)).toThrow(SiteConfigError);
  });

  it("rejects unsafe links with a readable path", () => {
    let message = "";
    try {
      defineSiteConfig({
        siteId: "sasarjan",
        footer: {
          siteLinks: [{ heading: "Explore", links: [{ label: "Bad", href: "javascript:alert(1)" }] }],
        },
      });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("Invalid @sasarjan/web-core site config");
    expect(message).toContain("footer.siteLinks[0].links[0].href");
    expect(message).toContain("Unsafe or unsupported link");
  });

  it("rejects an absolute ecosystemPath", () => {
    expect(() =>
      defineSiteConfig({ siteId: "itvidya", ecosystemPath: "https://itvidya.com/ecosystem" }),
    ).toThrow(/site-relative path/);
  });

  it("rejects unknown keys so typos are caught", () => {
    expect(() => defineSiteConfig({ siteId: "itvidya", footr: {} } as unknown as SiteConfig)).toThrow(
      SiteConfigError,
    );
  });

  it("accepts up to six main links for the lean footer", () => {
    const mainLinks = Array.from({ length: 6 }, (_, i) => ({ label: `Link ${i}`, href: `/${i}` }));
    const check = (links: typeof mainLinks) => () =>
      defineSiteConfig({ siteId: "itvidya", footer: { mainLinks: links } });
    expect(check(mainLinks)).not.toThrow();
    expect(check([...mainLinks, { label: "Link 6", href: "/6" }])).toThrow(/footer\.mainLinks/);
  });

  it("rejects an invalid contact email but allows null", () => {
    expect(() => defineSiteConfig({ siteId: "incubator", footer: { contactEmail: "nope" } })).toThrow();
    expect(() => defineSiteConfig({ siteId: "incubator", footer: { contactEmail: null } })).not.toThrow();
  });
});

describe("shared content", () => {
  it("passes its own schemas", () => {
    expect(() => validateSharedContent()).not.toThrow();
  });

  it("has exactly the seven approved domains", () => {
    expect(ecosystemSites.map((s) => s.domain).sort()).toEqual([
      "10xgrowth.com",
      "incubator.in",
      "itvidya.com",
      "nanhasitara.com",
      "sasarjan.com",
      "sevapremi.com",
      "talentexcel.com",
    ]);
  });

  it("rejects a site whose url points at another domain", () => {
    const broken = ecosystemSites.map((s) => (s.id === "itvidya" ? { ...s, url: "https://example.com" } : s));
    expect(ecosystemSitesSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects duplicate site ids", () => {
    const broken = [...ecosystemSites, ecosystemSites[0]];
    expect(ecosystemSitesSchema.safeParse(broken).success).toBe(false);
  });

  it("needs each of the seven sites once in the family", () => {
    const parse = (members: typeof familyContent.members) =>
      familyContentSchema.safeParse({ ...familyContent, members }).success;
    expect(parse(familyContent.members)).toBe(true);
    expect(parse(familyContent.members.slice(1))).toBe(false);
    expect(parse([...familyContent.members.slice(1), familyContent.members[1]!])).toBe(false);
  });

  it("reports only the lean footer's banner and invite as draft", () => {
    // All other shared copy is approved; see docs/CONTENT-GOVERNANCE.md. Reworded copy goes back to
    // draft and fails this until approved again. Once the owner approves the banner, expect [].
    expect(findDraftContent().map((draft) => draft.path)).toEqual(["communityContent"]);
  });
});
