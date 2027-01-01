import type { FamilyContent } from "../config/types";

/**
 * The lean footer's copy, word for word from the owner's brand sheet of 2026-12-29: the heading, its
 * sub-line, and each site's tagline, in the sheet's order.
 *
 * DRAFT until the owner approves the lean footer.
 */
export const familyContent: FamilyContent = {
  status: "draft",
  heading: "SaSarjan Family",
  tagline: "Co-creating collective prosperity",
  members: [
    { siteId: "sasarjan", tagline: "co·creating prosperity" },
    { siteId: "itvidya", tagline: "inner technology" },
    { siteId: "nanhasitara", tagline: "child-friendly communities" },
    { siteId: "talentexcel", tagline: "lifelong learning to excel" },
    { siteId: "sevapremi", tagline: "solve local problems" },
    { siteId: "incubator", tagline: "ideas to income and impact" },
    { siteId: "10xgrowth", tagline: "scaling organisations" },
  ],
};
