---
"@sasarjan/web-core": minor
---

Add a third footer, `variant="lean"`: one thin white footer that all seven sites can share, with the new
logos and taglines. `full` and `band` don't change.

**What it shows**, in three thin layers:

- your site's logo and tagline, up to six main links, and the rest of your links folded under "More";
- "SaSarjan Family. Co-creating collective prosperity" with the other six logos and taglines;
- one closing line: copyright, your notice if you have one, "About the ecosystem", contact email and
  policy links.

It is about 220px tall on a desktop and about half a screen on a phone.

**How to switch a site**

1. Put all your footer links in `footer.siteLinks`, and the few that matter most in the new
   `footer.mainLinks` (up to six; without it, the first six of `siteLinks` are used).
2. Move your contact email and policy links into the config (`contactEmail`, `policyLinks`).
3. Replace your whole footer, including the `band` or `full` inside it, with
   `<SharedFooter site={site} variant="lean" linkComponent={Link} />`. Pass a line you have to show, such as
   a safety or consent note, as `notice`.
4. Render it from a server component, so the logos add no JavaScript.

The lean footer is always white. It ignores your footer colour tokens and uses only `--swc-max-width` and
`--swc-gutter`.

**API additions** (all optional): `SharedFooter`'s `notice` prop, `footer.mainLinks`,
`ecosystem.overrides[site].tagline`, the labels `familyHeading`, `familyTagline` and `more`, and the
exports `familyContent` and, in `./config`, `familyContentSchema`.

**Draft copy.** The heading and taglines come from the owner's brand sheet. `familyContent` stays `draft`
until the owner approves the new footer, so this version can't ship on `latest` before that.
