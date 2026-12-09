# Checks

Run every check on every page. For local files, give the file path and line
number. For live pages, give the page URL and the nearest section heading.

## Severity

- **Broken**: a reader hits an error, a dead end, or a wrong result.
- **Inconsistent**: correct, but written differently in different places.
- **Style**: a readability or formatting problem that doesn't mislead.

When unsure, use the lower severity and say why.

## 1. Frontmatter (local files only)

- A doc's ID is its folder path plus its `id` field, or plus its file name
  (with any number prefix removed) if there is no `id`. Report two docs in
  the same folder that end up with the same ID. **Broken.**
- A missing `title` is fine if the page starts with an H1 heading, because
  Docusaurus uses that heading. If there is neither, report it. **Style.**
- If most pages in a folder set `sidebar_position`, report the ones that
  don't. **Style.**
- Live mode: frontmatter isn't visible. Check that each page has a title,
  and say in the report that frontmatter was not checked.

## 2. Internal links

- Local: a relative link to a .md or .mdx file must point to a file that
  exists. A link by URL path must match a page's URL. A `slug` field changes
  a page's URL, so take it into account before reporting a link as broken.
  **Broken.**
- Live: fetch each internal link target once. Report targets that fail or
  show the "Page Not Found" page. **Broken.**
- Anchors (#...): the anchor must match a heading on the target page.
  Headings get IDs from their text (lowercased, spaces as hyphens) unless
  they set a custom ID with {#custom-id}. **Broken.**
- External links: list them. Do not fetch them.

## 3. Endpoint naming

- Compare every endpoint path against the canonical forms in
  site-config.md. Report any page that writes one differently, such as
  /points/{lat}/{lon} or /points/{latitude},{longitude}. **Inconsistent.**

## 4. Code samples against the API specification

- Fetch the OpenAPI spec named in site-config.md once. Check that every
  endpoint path and query parameter used in a code sample exists in it.
  A path or parameter the spec doesn't have is **Broken**.
- The spec's parameter names may differ from the placeholders the docs use.
  Compare the structure of the path, and treat a naming difference alone as
  **Style**.
- Required headers come from site-config.md, not the spec. A sample that
  calls the API without a required header (such as User-Agent) is **Broken**.
- A sample that contradicts the text around it, for example by using a
  parameter the text calls deprecated, is **Inconsistent**.

## 5. Admonitions and MDX (local files only)

- Every `:::note`, `:::tip`, `:::info`, `:::warning`, or `:::danger` must
  have a closing `:::`. **Broken.**
- Every MDX component must be closed. **Broken.**
- Live mode: these can't be checked directly, because unclosed MDX usually
  stops the site from building. Report any literal `:::` text that appears
  on a rendered page, which means an admonition didn't render. **Broken.**
