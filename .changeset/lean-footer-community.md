---
"@sasarjan/web-core": minor
---

The `lean` footer now sits between two rulers in the seven brand colours, and gains a banner, "Bharat
SaSarjan. Together, let us solve the unsolved problems", beside an invite to the WhatsApp community. They
share one row on a desktop and stack on a phone. `full` and `band` don't change.

A site that upgrades gets the banner and invite without changes. To say who the community is for, set
`labels.communityText`. To leave the row out, set `footer.sections.community` to `false`.

**API additions** (all optional): `footer.sections.community`, the labels `bannerHeading`,
`bannerTagline`, `communityHeading`, `communityText` and `communityAction`, and the exports
`communityContent` and, in `./config`, `communityContentSchema`.
