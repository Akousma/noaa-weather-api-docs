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

- Check that every endpoint path and query parameter used in a code sample
  exists in the OpenAPI spec named in site-config.md. A path or parameter
  the spec doesn't have is **Broken**.
- Also check API URLs that appear in sample responses or prose, such as
  icon URLs, since readers may copy them. A path or parameter there that
  the spec doesn't have is **Style**. If the spec lists the path with no
  parameters, a query parameter on it is not in the spec: report it rather
  than listing it under "Not verified".
  URLs that serve as identifiers, such as the `type` in an error response
  (`https://api.weather.gov/problems/DataUnavailable`), are not endpoints:
  don't check them.
- A request to the bare API base URL in site-config.md, with no path (such
  as `https://api.weather.gov` or `https://api.weather.gov/`), is a
  connectivity check, not an endpoint. Don't report it, and don't list it
  under "Not verified".
- The spec is about 120 KB of JSON on a single line, too large to read in
  one fetch: the end, where `components.parameters` defines the parameter
  names, gets cut off. Line-based search doesn't help either. Look things up
  instead of reading the file:
  - **With a shell:** download it once to a temporary file and query it
    with jq. The docs-auditor agent may run only this exact command, which
    the project's permission rules allow:
    `curl -s -o /tmp/noaa-openapi.json https://api.weather.gov/openapi.json`.
    For another site, use `curl -s -o <tmp file> <spec URL>`.
    Most parameters are `$ref`s, so resolve them to names:
    ```
    jq -r '.paths | keys[]' /tmp/noaa-openapi.json
    jq -r --arg p "/alerts/active" '. as $s | $s.paths[$p].get.parameters[]
      | if has("$ref") then $s.components.parameters[."$ref"
      | ltrimstr("#/components/parameters/")].name else .name end' /tmp/noaa-openapi.json
    ```
  - **Without a shell:** fetch the spec once and ask the fetch for the list
    of paths and, for each path, its parameter names. If the result says the
    content was cut off, or a `$ref` can't be resolved, check what you can.
  - Either way, never guess. List every path or parameter you couldn't
    confirm under "Not verified" in the report. Don't count these as
    findings, and don't leave them out silently.
- The spec's parameter names may differ from the placeholders the docs use.
  Compare the structure of the path, not the placeholder names. A
  placeholder that matches the canonical form in site-config.md is not a
  finding, even when the spec names it differently (for example `{office}`
  where the spec has `{wfo}`). On a path site-config.md doesn't list, treat
  a naming difference alone as **Style**.
- Required headers come from site-config.md, not the spec. A sample that
  calls the API without a required header (such as User-Agent) is **Broken**,
  unless it leaves the header out on purpose and says so in a comment or the
  surrounding text (for example a "wrong" example or a test that expects a
  403). Don't report those.
- A sample that calls the API must use the standard User-Agent value from
  site-config.md, exactly. A different value is **Inconsistent**. This
  covers every way a sample sets it: a curl `-H` flag, a headers dict, a
  `USER_AGENT` constant, a session, or a client constructor. It does not
  cover text that explains the format, such as a format template or a list
  of good and bad examples; those are meant to differ.
- A sample that passes a `headers` variable (or a session) it doesn't define
  counts as sending the User-Agent only if the same page defines it in an
  earlier snippet or has a note saying what it holds. A partial the page
  renders, such as `_python-session.mdx`, counts as part of the page.
  Otherwise report it as **Style**: the reader can't tell what to pass.
- A sample that contradicts the text around it, for example by using a
  parameter the text calls deprecated, is **Inconsistent**.

## 5. Admonitions and MDX (local files only)

- Every `:::note`, `:::tip`, `:::info`, `:::warning`, or `:::danger` must
  have a closing `:::`. **Broken.**
- Every MDX component must be closed. **Broken.**
- A code block in a language the site renders specially must have that
  support enabled in docusaurus.config.js. For example, a ```` ```mermaid ````
  block needs `markdown.mermaid: true` and the `@docusaurus/theme-mermaid`
  theme; without them it shows as raw text. **Broken.**
- Live mode: these can't be checked directly, because unclosed MDX usually
  stops the site from building. Report any literal `:::` text that appears
  on a rendered page, which means an admonition didn't render. **Broken.**
