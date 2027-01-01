import type { FooterSections, Labels, LinkComponent, LinkGroup, LinkItem, SiteConfig } from "../config/types";
import { familyContent } from "../content/family";
import { getEcosystemSite } from "../content/sites";
import {
  DEFAULT_ECOSYSTEM_PATH,
  cx,
  resolveBottomLine,
  resolveLabels,
  resolveSiteName,
} from "../lib/resolve";
import { CommunityRow } from "./CommunityRow";
import { SafeLink } from "./SafeLink";
import type { SharedFooterProps } from "./SharedFooter";
import { SiteLogo } from "./SiteLogo";

const MAIN_LINKS = 6;

/**
 * A complete footer between two rulers in the seven brand colours. After the opening ruler: this site's
 * logo and main links, the other six logos, then the Bharat SaSarjan banner and WhatsApp invite. After
 * the closing ruler: one line with the copyright and the rest.
 */
export function LeanFooter({
  site,
  condensed = false,
  linkComponent,
  year,
  notice,
  className,
}: Omit<SharedFooterProps, "variant">) {
  const labels = resolveLabels(site);
  const siteName = resolveSiteName(site);
  const shows = (section: keyof FooterSections) => site.footer?.sections?.[section] !== false;
  const family = resolveFamily(site);
  const own = family.find((member) => member.id === site.siteId);
  const { main, more } = shows("siteLinks") ? splitLinks(site.footer) : { main: [], more: [] };
  const { copyright, contactEmail, policyLinks } = resolveBottomLine(site, labels, year);

  const cocreator = shows("cocreator") ? site.cocreator : undefined;
  const closingLinks: LinkItem[] = [];
  if (shows("ecosystemIntro") && !condensed) {
    closingLinks.push({ label: labels.aboutEcosystem, href: site.ecosystemPath ?? DEFAULT_ECOSYSTEM_PATH });
  }
  if (shows("contact") && contactEmail) {
    closingLinks.push({ label: contactEmail, href: `mailto:${contactEmail}` });
  }
  if (shows("policies")) closingLinks.push(...policyLinks);

  return (
    <footer className={cx("swc-root swc-footer swc-footer--lean", className)}>
      <div className="swc-lean__ruler swc-lean__ruler--open" aria-hidden="true">
        <svg className="swc-lean__ruler-flower" viewBox="342 94 1228 1228" focusable="false">
          <use href="#swc-flower" />
        </svg>
      </div>
      <div className="swc-lean">
        <div className="swc-lean__site">
          {own ? (
            <SafeLink href="/" linkComponent={linkComponent} className="swc-logo swc-logo--own">
              <SiteLogo siteId={own.id} name={siteName} tagline={own.tagline} size={44} definesFlower />
            </SafeLink>
          ) : null}
          {main.length > 0 || more.length > 0 ? (
            <nav aria-label={siteName} className="swc-lean__nav">
              <LinkList
                links={main}
                labels={labels}
                linkComponent={linkComponent}
                className="swc-lean__links"
                spaceFor={more.length > 0 ? labels.more : undefined}
              />
              {more.length > 0 ? (
                <details className="swc-lean__more">
                  <summary className="swc-lean__summary">{labels.more}</summary>
                  <div className="swc-lean__groups">
                    {more.map((group) => (
                      <div key={group.heading}>
                        <h2 className="swc-lean__group-heading">{group.heading}</h2>
                        <LinkList
                          links={group.links}
                          labels={labels}
                          linkComponent={linkComponent}
                          className="swc-lean__group-links"
                        />
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
            </nav>
          ) : null}
        </div>

        {shows("ecosystemLinks") ? (
          <nav aria-label={labels.familyHeading} className="swc-lean__family">
            <div className={cx("swc-lean__family-head", cocreator && "swc-lean__family-head--cta")}>
              <h2 className="swc-lean__heading">{labels.familyHeading}</h2>
              <p className="swc-lean__tagline">{labels.familyTagline}</p>
              {cocreator ? (
                <SafeLink
                  href={cocreator.href}
                  linkComponent={linkComponent}
                  className="swc-footer__link swc-lean__cta"
                >
                  {cocreator.label ?? labels.becomeCoCreator}
                </SafeLink>
              ) : null}
            </div>
            <ul className="swc-lean__logos">
              {family
                .filter((member) => member !== own)
                .map((member) => (
                  <li key={member.id}>
                    <SafeLink
                      href={member.url}
                      className="swc-logo"
                      newTab={site.ecosystem?.openInNewTab}
                      newTabLabel={labels.opensInNewTab}
                    >
                      <SiteLogo siteId={member.id} name={member.name} tagline={member.tagline} size={34} />
                    </SafeLink>
                  </li>
                ))}
            </ul>
          </nav>
        ) : null}

        {shows("community") ? <CommunityRow labels={labels} newTab={site.ecosystem?.openInNewTab} /> : null}

        <div className="swc-lean__ruler" aria-hidden="true" />

        <div className="swc-lean__closing">
          {notice ? <div className="swc-lean__notice">{notice}</div> : null}
          <p className="swc-footer__copyright">{copyright}</p>
          {closingLinks.length > 0 ? (
            <LinkList
              links={closingLinks}
              labels={labels}
              linkComponent={linkComponent}
              className="swc-lean__links"
            />
          ) : null}
        </div>
      </div>
    </footer>
  );
}

/** The seven sites in display order with their taglines. A site's text overrides win. */
function resolveFamily(site: SiteConfig) {
  return familyContent.members.flatMap(({ siteId, tagline }) => {
    const entry = getEcosystemSite(siteId);
    return entry ? [{ ...entry, tagline, ...site.ecosystem?.overrides?.[siteId] }] : [];
  });
}

/** The links beside the logo, and the remaining ones, still in their groups, for "More". */
function splitLinks(footer: SiteConfig["footer"]): { main: LinkItem[]; more: LinkGroup[] } {
  const groups = footer?.siteLinks ?? [];
  const main = footer?.mainLinks ?? groups.flatMap((group) => group.links).slice(0, MAIN_LINKS);
  const shown = new Set(main.map((link) => link.href));
  const more = groups
    .map((group) => ({ ...group, links: group.links.filter((link) => !shown.has(link.href)) }))
    .filter((group) => group.links.length > 0);
  return { main, more };
}

function LinkList({
  links,
  labels,
  linkComponent,
  className,
  spaceFor,
}: {
  links: LinkItem[];
  labels: Required<Labels>;
  linkComponent?: LinkComponent;
  className: string;
  /** Text of the button that the stylesheet places at the end of the list's last line. */
  spaceFor?: string;
}) {
  return (
    <ul className={className} data-space-for={spaceFor}>
      {links.map((link) => (
        <li key={`${link.href}|${link.label}`}>
          <SafeLink
            href={link.href}
            linkComponent={linkComponent}
            className="swc-footer__link"
            newTabLabel={labels.opensInNewTab}
          >
            {link.label}
          </SafeLink>
        </li>
      ))}
    </ul>
  );
}
