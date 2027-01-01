// @vitest-environment node
//
// Server-rendering checks. Runs under React 19 (`pnpm test`) and React 18.3
// (`pnpm test:react18`, which aliases react/react-dom to the 18.3 packages).
import { version } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EcosystemLinks, IntroductionPage, SharedFooter, SharedPageLayout } from "../src";

const expectedMajor = process.env.EXPECTED_REACT_MAJOR ?? "19";

describe(`server rendering on React ${version}`, () => {
  it("runs on the expected React major", () => {
    expect(version.split(".")[0]).toBe(expectedMajor);
  });

  it.each([
    ["SharedFooter full", <SharedFooter key="a" site={{ siteId: "sasarjan" }} year={2026} />],
    ["SharedFooter band", <SharedFooter key="b" site={{ siteId: "sasarjan" }} variant="band" />],
    [
      "SharedFooter lean, with links, CoCreator and a notice",
      <SharedFooter
        key="j"
        variant="lean"
        year={2026}
        notice="A notice"
        site={{
          siteId: "nanhasitara",
          cocreator: { href: "/cocreate" },
          footer: {
            siteLinks: [{ heading: "Explore", links: [{ label: "Home", href: "/" }] }],
            mainLinks: [{ label: "About", href: "/about" }],
          },
        }}
      />,
    ],
    [
      "SharedFooter full, condensed, with CoCreator",
      <SharedFooter
        key="f"
        site={{ siteId: "sevapremi", cocreator: { href: "/cocreate" } }}
        condensed
        year={2026}
      />,
    ],
    [
      "SharedFooter band, condensed, with CoCreator",
      <SharedFooter
        key="g"
        site={{ siteId: "10xgrowth", cocreator: { href: "/cocreate" } }}
        variant="band"
        condensed
      />,
    ],
    ["EcosystemLinks", <EcosystemLinks key="c" site={{ siteId: "itvidya" }} />],
    ["IntroductionPage", <IntroductionPage key="d" site={{ siteId: "incubator" }} />],
    [
      "IntroductionPage with CoCreator, CTAs and children",
      <IntroductionPage
        key="h"
        site={{
          siteId: "sasarjan",
          cocreator: { href: "/cocreate" },
          introduction: { ctas: [{ label: "Start", href: "/start" }] },
        }}
      >
        <p>Site content</p>
      </IntroductionPage>,
    ],
    [
      "IntroductionPage with 0.1-shape content",
      <IntroductionPage
        key="i"
        site={{ siteId: "sevapremi" }}
        content={{
          status: "draft",
          eyebrow: "e",
          title: "t",
          lead: ["l"],
          vision: { id: "v", title: "V", paragraphs: [] },
          cocreation: { id: "c", title: "C", paragraphs: [] },
          initiatives: { id: "i", title: "I", paragraphs: [] },
        }}
      />,
    ],
    [
      "SharedPageLayout",
      <SharedPageLayout key="e" title="Title" sections={[{ id: "s", title: "S", body: ["x"] }]} />,
    ],
  ])("%s renders to a string without a DOM", (_name, element) => {
    expect(typeof window).toBe("undefined");
    const html = renderToString(element);
    expect(html).toContain("swc-root");
    // No inline event handlers or scripts: nothing for the browser to hydrate.
    expect(html).not.toMatch(/<script|\son[a-z]+=/i);
  });

  it("produces deterministic markup for the same input (no hydration drift)", () => {
    const render = () => renderToStaticMarkup(<SharedFooter site={{ siteId: "talentexcel" }} year={2026} />);
    expect(render()).toBe(render());
  });

  it("never renders an unsafe href", () => {
    const html = renderToStaticMarkup(
      <SharedFooter
        year={2026}
        site={{
          siteId: "sasarjan",
          footer: { siteLinks: [{ heading: "x", links: [{ label: "Bad", href: "javascript:alert(1)" }] }] },
        }}
      />,
    );
    expect(html).not.toContain("javascript:");
  });
});
