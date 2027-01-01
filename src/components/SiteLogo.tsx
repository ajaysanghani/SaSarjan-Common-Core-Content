import type { SiteId } from "../config/types";
import { flowerPath, logoArt } from "../content/logos";

/** The lettering's box in the logo's own units: from its left edge, and from ascender to baseline. */
const LEFT = 1765;
const TOP = 325;
const HEIGHT = 475;
const FLOWER_SIZE = 1228;

export interface SiteLogoProps {
  siteId: SiteId;
  /** Read aloud in place of the lettering. */
  name: string;
  /** The line under the lettering. Real text, so it stays readable when small and can be translated. */
  tagline: string;
  /** Height of the flower in CSS pixels. The lettering scales with it. */
  size: number;
  /**
   * Writes the flower's outline into the page. Set it on the first logo only: the others reuse that
   * outline in their own colour, so the flower is sent once and not seven times.
   */
  definesFlower?: boolean;
}

/** A site's logo: the flower and lettering as inline SVG, which needs no image requests. */
export function SiteLogo({ siteId, name, tagline, size, definesFlower = false }: SiteLogoProps) {
  const art = logoArt[siteId];
  const width = art.right - LEFT;
  const scale = size / FLOWER_SIZE;
  return (
    <>
      <svg
        className="swc-logo__flower"
        viewBox={`342 94 ${FLOWER_SIZE} ${FLOWER_SIZE}`}
        width={size}
        height={size}
        fill={art.flower}
        aria-hidden="true"
        focusable="false"
      >
        {definesFlower ? <path id="swc-flower" d={flowerPath} /> : <use href="#swc-flower" />}
      </svg>
      <span className="swc-logo__text">
        <span className="swc-sr-only">{name}</span>{" "}
        <svg
          className="swc-logo__name"
          viewBox={`${LEFT} ${TOP} ${width} ${HEIGHT}`}
          width={Math.round(width * scale * 10) / 10}
          height={Math.round(HEIGHT * scale * 10) / 10}
          fill={art.ink}
          aria-hidden="true"
          focusable="false"
        >
          <path d={art.lettering} />
        </svg>
        <span className="swc-logo__tagline">{tagline}</span>
      </span>
    </>
  );
}
