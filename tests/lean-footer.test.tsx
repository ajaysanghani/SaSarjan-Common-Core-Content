import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SharedFooter, communityContent, familyContent, getEcosystemSite } from "../src";
import type { SharedFooterProps, SiteConfig, SiteId } from "../src";
import { siteIds } from "../src/config";

const link = (label: string) => ({ label, href: `/${label.toLowerCase().replaceAll(" ", "-")}` });
const siteLinks = [
  { heading: "Learn", links: ["Courses", "Articles", "Events", "Videos"].map(link) },
  { heading: "Take part", links: ["Volunteer", "Donate", "Partner", "Contact"].map(link) },
];

function renderLean(site: SiteConfig, props: Partial<SharedFooterProps> = {}) {
  const { container } = render(<SharedFooter site={site} variant="lean" year={2027} {...props} />);
  return { root: screen.getByRole("contentinfo"), container };
}

const names = (links: HTMLElement[]) => links.map((element) => element.textContent);

/** The links shown next to the logo, and the groups behind "More". */
function siteNav(name: string) {
  const nav = screen.getByRole("navigation", { name });
  const more = nav.querySelector("details");
  const all = Array.from(nav.querySelectorAll("a"));
  return {
    more,
    shown: names(all.filter((a) => !more?.contains(a))),
    folded: names(all.filter((a) => more?.contains(a))),
  };
}

describe("lean footer: the family", () => {
  it.each(siteIds)(
    "%s: its own logo leads home, and the other six link to their sites in order",
    (siteId) => {
      const { root, container } = renderLean({ siteId });
      expect(container.querySelectorAll("footer")).toHaveLength(1);
      expect(root).toHaveClass("swc-footer", "swc-footer--lean");

      const own = familyContent.members.find((member) => member.siteId === siteId)!;
      const others = familyContent.members.filter((member) => member !== own);
      const home = within(root).getByRole("link", {
        name: `${getEcosystemSite(siteId)!.name} ${own.tagline}`,
      });
      expect(home).toHaveAttribute("href", "/");

      const family = within(root).getByRole("navigation", { name: "SaSarjan Family" });
      expect(within(family).getByRole("heading", { level: 2, name: "SaSarjan Family" })).toBeInTheDocument();
      expect(within(family).getByText("Co-creating collective prosperity")).toBeInTheDocument();
      const links = within(family).getAllByRole("link");
      expect(links.map((a) => a.getAttribute("href"))).toEqual(
        others.map((member) => getEcosystemSite(member.siteId)!.url),
      );
      expect(names(links)).toEqual(
        others.map((member) => `${getEcosystemSite(member.siteId)!.name} ${member.tagline}`),
      );
    },
  );

  it("sends the flower's outline once and reuses it for the other logos, the ruler and the banner", () => {
    const { root } = renderLean({ siteId: "sevapremi" });
    const art = root.querySelectorAll("svg");
    // Seven logos in two parts, the ruler's flower, the banner's flower and WhatsApp's mark.
    expect(art).toHaveLength(17);
    art.forEach((svg) => expect(svg.closest('[aria-hidden="true"]')).not.toBeNull());
    expect(root.querySelectorAll("path#swc-flower")).toHaveLength(1);
    expect(root.querySelectorAll('use[href="#swc-flower"]')).toHaveLength(8);
  });

  it("opens the sister sites in a new tab only when configured", () => {
    const { root } = renderLean({ siteId: "itvidya", ecosystem: { openInNewTab: true } });
    const family = within(root).getByRole("navigation", { name: "SaSarjan Family" });
    for (const a of within(family).getAllByRole("link")) {
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
      expect(a).toHaveTextContent("(opens in a new tab)");
    }
    expect(root.querySelector(".swc-logo--own")).not.toHaveAttribute("target");
  });
});

describe("lean footer: the site's own links", () => {
  it("shows the first six beside the logo and folds the rest under More", () => {
    renderLean({ siteId: "itvidya", footer: { siteLinks } });
    const { shown, folded, more } = siteNav("IT Vidya");
    expect(shown).toEqual(["Courses", "Articles", "Events", "Videos", "Volunteer", "Donate"]);
    expect(folded).toEqual(["Partner", "Contact"]);
    expect(more).not.toHaveAttribute("open");
    expect(within(more!).getByText("More").tagName).toBe("SUMMARY");
    // A group whose links are all shown already leaves no empty heading behind.
    expect(within(more!).queryByText("Learn")).toBeNull();
    expect(within(more!).getByText("Take part")).toBeInTheDocument();
  });

  it("lets the site choose the links beside the logo, without repeating them under More", () => {
    renderLean({
      siteId: "itvidya",
      footer: { siteLinks, mainLinks: [link("Contact"), link("Courses"), link("Login")] },
    });
    const { shown, folded } = siteNav("IT Vidya");
    expect(shown).toEqual(["Contact", "Courses", "Login"]);
    expect(folded).toEqual(["Articles", "Events", "Videos", "Volunteer", "Donate", "Partner"]);
  });

  it("has no More button when every link fits, and no link area without links", () => {
    renderLean({ siteId: "itvidya", footer: { siteLinks: siteLinks.slice(0, 1) } });
    expect(siteNav("IT Vidya").more).toBeNull();
    document.body.replaceChildren();
    renderLean({ siteId: "itvidya" });
    expect(screen.queryByRole("navigation", { name: "IT Vidya" })).toBeNull();
  });

  it("uses the linkComponent for site-relative links only", () => {
    const Link = ({ href, children }: { href: string; children?: React.ReactNode }) => (
      <a href={href} data-router-link="">
        {children}
      </a>
    );
    const { root } = renderLean(
      { siteId: "10xgrowth", footer: { siteLinks, contactEmail: "team@example.com" } },
      { linkComponent: Link },
    );
    const routed = Array.from(root.querySelectorAll("a")).map((a) => [
      a.getAttribute("href")!.startsWith("/"),
      a.hasAttribute("data-router-link"),
    ]);
    expect(routed.every(([internal, viaRouter]) => internal === viaRouter)).toBe(true);
  });
});

describe("lean footer: the closing line", () => {
  const footer: SiteConfig["footer"] = {
    siteLinks,
    contactEmail: "team@example.com",
    policyLinks: [link("Privacy")],
    launchYear: 2026,
  };
  const closingLinks = (root: HTMLElement) =>
    Array.from(root.querySelectorAll(".swc-lean__closing a")).map((a) => a.getAttribute("href"));

  it("holds the copyright, the ecosystem link, the contact and the policies", () => {
    const { root } = renderLean({ siteId: "nanhasitara", footer });
    expect(within(root).getByText("© 2026–2027 Nanha Sitara")).toBeInTheDocument();
    expect(closingLinks(root)).toEqual(["/ecosystem", "mailto:team@example.com", "/privacy"]);
  });

  it("shows a notice, which may contain links", () => {
    renderLean(
      { siteId: "nanhasitara" },
      {
        notice: (
          <>
            If a child is in danger, call <a href="tel:1098">1098</a>.
          </>
        ),
      },
    );
    expect(screen.getByText(/If a child is in danger/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "1098" })).toHaveAttribute("href", "tel:1098");
  });

  it("drops the ecosystem link when condensed, for the /ecosystem page", () => {
    const { root } = renderLean({ siteId: "nanhasitara", footer }, { condensed: true });
    expect(closingLinks(root)).toEqual(["mailto:team@example.com", "/privacy"]);
  });

  it("leaves out each part that is turned off", () => {
    const { root } = renderLean({
      siteId: "nanhasitara",
      cocreator: { href: "/cocreate" },
      footer: {
        ...footer,
        sections: {
          ecosystemIntro: false,
          ecosystemLinks: false,
          siteLinks: false,
          contact: false,
          policies: false,
          community: false,
        },
      },
    });
    expect(within(root).queryByRole("navigation")).toBeNull();
    expect(within(root).getAllByRole("link")).toHaveLength(1);
    expect(within(root).getByText("© 2026–2027 Nanha Sitara")).toBeInTheDocument();
  });
});

describe("lean footer: rulers, banner and WhatsApp invite", () => {
  it("runs in order: ruler, links, family, banner and invite, ruler, closing line", () => {
    const { root } = renderLean({ siteId: "nanhasitara", footer: { siteLinks } });
    const order = [
      ".swc-lean__ruler--open",
      ".swc-lean__site",
      ".swc-lean__family",
      ".swc-lean__banner",
      ".swc-lean__invite",
      ".swc-lean__ruler:not(.swc-lean__ruler--open)",
      ".swc-lean__closing",
    ].map((selector) => root.querySelector(selector)!);
    order.slice(1).forEach((element, index) => {
      expect(order[index]!.compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
  });

  it("shows the owner's words and links to the community", () => {
    const { root } = renderLean({ siteId: "sasarjan" });
    expect(within(root).getByRole("heading", { level: 2, name: "Bharat SaSarjan" })).toBeInTheDocument();
    expect(within(root).getByText("Together, let us solve the unsolved problems")).toBeInTheDocument();
    expect(
      within(root).getByRole("link", { name: "Join now: Bharat SaSarjan WhatsApp Community" }),
    ).toHaveAttribute("href", communityContent.invite.href);
  });

  it("makes the whole banner one link to the Bharat SaSarjan page, in a new tab only when configured", () => {
    const banner = () => screen.getByRole("link", { name: /^Bharat SaSarjan Together, let us solve/ });
    renderLean({ siteId: "incubator" });
    expect(banner()).toHaveAttribute("href", "https://www.incubator.in/bharat-sasarjan");
    expect(banner()).not.toHaveAttribute("target");
    expect(within(banner()).getByRole("heading", { level: 2, name: "Bharat SaSarjan" })).toBeInTheDocument();
    document.body.replaceChildren();
    renderLean({ siteId: "itvidya", ecosystem: { openInNewTab: true } });
    expect(banner()).toHaveAttribute("target", "_blank");
    expect(banner()).toHaveAttribute("rel", "noopener noreferrer");
    expect(banner()).toHaveTextContent("(opens in a new tab)");
  });

  it("lets a site word the invite for its own readers, or leave the row out", () => {
    renderLean({ siteId: "nanhasitara", labels: { communityText: "For adults." } });
    expect(screen.getByText("For adults.")).toBeInTheDocument();
    expect(screen.queryByText(communityContent.invite.text)).toBeNull();
    document.body.replaceChildren();
    const { root } = renderLean({ siteId: "nanhasitara", footer: { sections: { community: false } } });
    expect(root.querySelector(".swc-lean__community")).toBeNull();
    expect(root.querySelectorAll(".swc-lean__ruler")).toHaveLength(2);
  });
});

describe("lean footer: CoCreator and translations", () => {
  it("links to the CoCreator destination only when there is one and it isn't turned off", () => {
    const cta = () => screen.queryByRole("link", { name: "Become a CoCreator" });
    const show = (site: Omit<SiteConfig, "siteId">) => {
      document.body.replaceChildren();
      renderLean({ siteId: "sasarjan", ...site });
      return cta();
    };
    expect(show({})).toBeNull();
    expect(show({ cocreator: { href: "/join" } })).toHaveAttribute("href", "/join");
    expect(show({ cocreator: { href: "/join" }, footer: { sections: { cocreator: false } } })).toBeNull();
  });

  it("takes translated names, taglines and labels from the site config", () => {
    const { root } = renderLean({
      siteId: "sevapremi",
      siteName: "सेवाप्रेमी",
      footer: { siteLinks },
      ecosystem: {
        overrides: {
          sevapremi: { tagline: "स्थानीय समस्याएँ सुलझाएँ" },
          sasarjan: { name: "स सर्जन", tagline: "सह-सृजन" },
        } satisfies Partial<Record<SiteId, { name?: string; tagline?: string }>>,
      },
      labels: { familyHeading: "सर्जन परिवार", familyTagline: "सामूहिक समृद्धि", more: "और" },
    });
    expect(within(root).getByRole("link", { name: "सेवाप्रेमी स्थानीय समस्याएँ सुलझाएँ" })).toHaveAttribute(
      "href",
      "/",
    );
    const family = within(root).getByRole("navigation", { name: "सर्जन परिवार" });
    expect(within(family).getByRole("link", { name: "स सर्जन सह-सृजन" })).toBeInTheDocument();
    expect(within(family).getByText("सामूहिक समृद्धि")).toBeInTheDocument();
    expect(within(root).getByText("और").tagName).toBe("SUMMARY");
  });
});
