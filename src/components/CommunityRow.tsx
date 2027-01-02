import type { Labels } from "../config/types";
import { communityContent } from "../content/community";
import { SafeLink } from "./SafeLink";

/** WhatsApp's mark, from Simple Icons (CC0). */
const WHATSAPP_MARK =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

/** The Bharat SaSarjan banner, one link as a whole, and beside it on a desktop the WhatsApp community invite. */
export function CommunityRow({ labels, newTab }: { labels: Required<Labels>; newTab?: boolean }) {
  return (
    <div className="swc-lean__community">
      <SafeLink
        href={communityContent.href}
        className="swc-lean__banner"
        newTab={newTab}
        newTabLabel={labels.opensInNewTab}
      >
        {/* The outline comes from the site's own logo, in the same footer. */}
        <svg
          className="swc-lean__banner-flower"
          viewBox="342 94 1228 1228"
          aria-hidden="true"
          focusable="false"
        >
          <use href="#swc-flower" />
        </svg>
        <h2 className="swc-lean__banner-heading">{labels.bannerHeading}</h2>
        <p className="swc-lean__banner-tagline">{labels.bannerTagline}</p>
      </SafeLink>
      <div className="swc-lean__invite">
        <svg className="swc-lean__invite-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={WHATSAPP_MARK} />
        </svg>
        <div className="swc-lean__invite-text">
          <h2 className="swc-lean__invite-heading">{labels.communityHeading}</h2>
          <p className="swc-lean__invite-line">{labels.communityText}</p>
        </div>
        <SafeLink
          href={communityContent.invite.href}
          className="swc-lean__join"
          newTab={newTab}
          newTabLabel={labels.opensInNewTab}
        >
          {labels.communityAction}
          <span className="swc-sr-only">: {labels.communityHeading}</span>
        </SafeLink>
      </div>
    </div>
  );
}
