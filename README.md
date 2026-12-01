# Research and Engineering Portfolio

A fully static Next.js portfolio for research records, engineering projects, technical notes, and a curriculum vitae. Unfinished owner content stays in source files as explicit placeholders but is withheld from public output until it passes the publishing gate.

## Stack

- Next.js 16 App Router and React 19
- TypeScript in strict mode
- Tailwind CSS 4
- Filesystem MDX parsed with `gray-matter` and rendered with `next-mdx-remote/rsc`
- Zod frontmatter validation
- Node's built-in test runner
- Static export to `out/`

The site has no runtime server, middleware, database, CMS, analytics, or browser storage. The build intentionally uses Next.js's supported webpack mode because Turbopack's CSS worker cannot bind its local port in some restricted build environments.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3101`. The dedicated portfolio port avoids service workers
left by other local apps on port 3000 intercepting its HTML or CSS. In particular,
MindOS's offline worker on `localhost:3000` can serve stale assets even when this
repository does not register a service worker. Keep the apps on separate origins;
do not clear another app's offline data to preview the portfolio.

Before committing or deploying, run:

```bash
npm run lint
npm test
```

`npm test` runs helper unit tests, a normal preview export, a production fixture export that exercises dynamic MDX routes, and a preview deployment export with a configured origin. It restores the normal local preview after fixture checks.

To preview the production export locally, run `npm run build` followed by `npm start`,
then open `http://127.0.0.1:4173`. The preview command needs Python 3. This project
uses static export, so `next start` is not a supported way to serve it.

## Content model

Content lives under `src/content/`. Each `.mdx` filename becomes its stable public slug, so renaming a published file changes its URL.

### Papers

Directory: `src/content/papers/`

Required frontmatter: `title`, `authors` in exact publication order, `venue`, `year`, `status`, `role`, `abstract`, `takeaway`, `draft`, and `order`.

Optional frontmatter: `pdfUrl`, `codeUrl`, `bibtex`, and `abstractLabel` (`as submitted` by default, or `summary`).

`status` is `published`, `accepted`, `in-progress`, or `thesis`. A thesis is grouped separately from publications and uses dissertation-institution metadata rather than conference metadata. `role` is `lead-author` or `co-author`. Takeaways must remain supported by the source material. The MDX body is optional and appears only when it is non-empty and contains no unresolved placeholder.

### Projects

Directory: `src/content/projects/`

Required frontmatter: `title`, `problem`, `approach`, `result`, `stack`, `repoUrl`, `status`, `draft`, and `order`. `liveUrl` is optional. `status` is `live`, `complete`, `archived`, or `wip`. Use `complete` for a finished source-code project without a hosted demo. Results describe verified functionality; performance numbers need a named dataset and evaluation protocol.

The Projects page renders every public record by `order`. The homepage Projects station and Selected projects both use the first three. The Live filter uses `status`. AI & NLP, Web and Mobile use the optional `tags` array (`ai`, `web`, `mobile`). Project MDX bodies are not rendered.

### Notes

Directory: `src/content/notes/`

Required frontmatter: `title`, ISO date `date`, `summary`, and `draft`. A note also requires a non-empty, placeholder-free MDX body. Public notes are sorted newest first.

## Publishing content

An entry becomes public only when:

1. `draft` is explicitly `false`.
2. Every frontmatter value used by its public view is complete and contains no unresolved placeholder marker.
3. For a note, the MDX body is also non-empty and complete.

Malformed frontmatter still fails the build with the offending filename. Draft or incomplete records are excluded from lists, navigation data, detail routes, metadata, and the sitemap. Keep unresolved owner facts in their source files; do not replace them with plausible guesses.

To add content, use a record under `tests/fixtures/content/` as a schema example, choose a stable lowercase filename, complete the schema, leave `draft: true` while editing, and switch it to `false` only after checking every claim and link. Never publish the fixture text itself. Paper author arrays are never reordered. Notes are currently empty and omitted from navigation.

Projects may include an `image` object (local `src`, `alt`, `caption`, `width`, `height`) and a `caseStudy` object (`contribution`, `decision`, `limitation`). Project cards show the image when available. The Projects page also shows the case study under Engineering notes.

Four records have screenshots under `public/images/projects/`.

| File | What it shows |
| --- | --- |
| `first-live-run.png` | ResearchPilot’s first local Groq report. The displayed quotes include HotpotQA, which the answer omitted. Copied from the [ResearchPilot repository](https://github.com/alve775/ResearchPilot/blob/main/docs/images/first-live-run.png). |
| `ritu-live-demo.jpg` | The sowing scene and dashboard entry on Ritu’s landing page, captured 30 November 2026 from the [live demo](https://ritu-three.vercel.app). |
| `resume-evaluator.jpg` | The deployed Resume Evaluator landing page and its illustrative score, captured 8 September 2026. |
| `bangla-sentence-classifier.jpg` | One Bangla prediction from the deployed TextLabRUET classifier, captured 8 September 2026. |

## Site identity, CV, and production origin

The canonical name, positioning, bio, public email, and profile destinations live in `src/lib/site.ts`. Profiles are optional individually, including ORCID; use `null` for an omitted destination. Placeholder-bearing or malformed contact values are omitted from links and JSON-LD.

The static `/about/` page reads its introduction, at-a-glance facts and capabilities from `aboutContent` in the same file. Capability proof links identify papers and projects by their MDX slugs. Paper links lead to the research detail pages, including the QPAIN paper that describes the Bangla dataset. Project links lead to anchored entries on `/projects/`, and live links use the published project's `liveUrl`. Missing or unpublished records do not produce links. Add an owner-supplied portrait at `public/images/about.jpg` to show it beside the introduction on the next build; the at-a-glance facts sit in a strip below both. The photo is shown whole at its own shape, never cropped or padded, so keep it 3:4 (for example 1200×1600) with EXIF and GPS metadata removed; if the shape changes, update the `width` and `height` on the image in `src/app/about/page.tsx` to match. Without the file, the introduction uses the full width.

About and the HTML CV list publications from public MDX papers with `status: published`. Each About row links to the paper’s research page and uses its role, title, venue and year.

Edit achievements and leadership once in `aboutContent.achievements` and `aboutContent.leadership`. About shows each achievement's description. The HTML CV lists its result, name and year after Publications. Both pages show the role, organisation, description and year for each leadership entry. Use a numeric year for a single year or a date range such as `2023–present` for an ongoing role. Both pages omit records with unresolved placeholders.

Set the final origin at build time:

```bash
NEXT_PUBLIC_SITE_URL="$YOUR_FINAL_HTTPS_ORIGIN" npm run build
```

The configured value must be an absolute HTTPS URL with a public hostname. A missing value creates a safe preview. An invalid configured value fails the build.

The CV page downloads `public/cv.pdf` when the file exists. The current file is a byte-for-byte copy of the owner-supplied `Kamruzzaman_Khan_Alve_AI_Engineer_CV.pdf` (SHA-256 `ea5c9807cfac3caf2021abe3bd7519f35b67c5810d2b336fcd165af8a0cca8c2`).
The HTML CV reads publications and its selected projects from the MDX records, so their titles and project descriptions have one website source. `cvContent.projectSlugs` in `src/lib/site.ts` preserves the CV's ordering. Education, experience, and skills also live in `cvContent`. The owner must update `public/cv.pdf` by hand to match the HTML CV, including the Achievements and Leadership sections.

The site becomes indexable only when all five launch conditions pass:

1. A valid production origin exists.
2. The public email and at least one profile URL validate.
3. At least one paper is public.
4. `public/cv.pdf` exists.
5. The build is not a Vercel preview (`VERCEL_ENV=preview`).

Until then, pages emit `noindex, nofollow`, `robots.txt` disallows crawling, and `sitemap.xml` contains no public URL entries. The static `public/opengraph-image.png` fallback is linked only when a valid production origin exists.

## Testing overrides

The export suite uses two build-time overrides for controlled fixtures:

- `PORTFOLIO_CONTENT_DIR` selects a test-only content root.
- `PORTFOLIO_CV_PATH` selects a test-only CV path.

Do not set these in production deployment settings.

## Deployment

Connect the repository to Vercel and use `npm run build`. Next.js writes the portable site to `out/`; there are no server functions or middleware matchers. Vercel preview deployments always remain crawl-blocked, even if a production origin is available. On another preview host, set `VERCEL_ENV=preview` explicitly or leave the production origin unset.

The same `out/` directory can be served by any static host that preserves directory indexes and trailing-slash routes.

The verified GitHub repository is [alve775/Portfolio](https://github.com/alve775/Portfolio).
Its repository homepage field still points to an older Vercel address; do not use
that field as a confirmed production origin. No deployment was performed during
the September 8 content-completion pass.

For Vercel deployment and diagnostics, installing the CLI with `npm i -g vercel`
is recommended; it enables `vercel env pull`, `vercel deploy`, and `vercel logs`.

## Featured projects — November 30, 2026

The homepage features ResearchPilot, Ritu and Resume Evaluator, in that order. The Projects page lists seven public records. Three are live, four are tagged AI & NLP, three are tagged Web and two are tagged Mobile. Projects can appear in more than one filter.

| Project | Source and scope |
| --- | --- |
| ResearchPilot | In development. The first local Groq run corrected a misquotation and missed a shared dataset. The AI/ML station links to the repository and retains the live Bangla classifier. [Project README](https://github.com/alve775/ResearchPilot#readme) and [portfolio notes](https://github.com/alve775/ResearchPilot/blob/main/docs/portfolio.md). |
| Ritu | Team Code_Geass’s entry for the NASA Space Apps Challenge 2026. The project record uses the team’s published credit for Alve’s contribution. The demo homepage responded to an HTTP check. [Project README](https://github.com/alve775/Ritu#readme) and [live demo](https://ritu-three.vercel.app). |

Lint, 34 unit tests and 13 export tests passed. Local browser checks at 1440, 768, 375 and 320 px verified the two AI/ML links, the featured order, the visible cards under each filter, image loading and Ritu’s contribution panel. Desktop and mobile captures are saved as `output/playwright/featured-ai-*.png` and `output/playwright/featured-projects-*.png` (git-ignored).

## Content verification — September 8, 2026

| Content | Source and scope |
| --- | --- |
| Identity, education, experience, skills, four profiles | Verified in September against the owner-supplied `Kamruzzaman_Khan_Alve_Junior_ML_Engineer_CV.pdf`. |
| QPAIN paper | [Registered DOI](https://doi.org/10.1109/QPAIN69676.2026.11546339), publisher-deposited Crossref metadata, existing submitted abstract, and owner CV. Verified full title, author order, 2026 publication, pages, and DOI. No superiority claim from the tiny reported model gap. |
| BEA paper | [ACL Anthology](https://aclanthology.org/2026.bea-1.73/) and its BibTeX export. Preserves the full published title, including the team name “Failure,” and the exact two-author order. |
| Undergraduate thesis | Local RUET thesis `document.tex`, `chapters/i_cover.tex`, and `chapters/iv_abstract.tex`. Supervisor is credited separately from authorship. The overview is labelled a summary, and the subsequent five-arm journal rerun is not presented as a published result. |
| Resume Evaluator | [Repository](https://github.com/alve775/Resume-Evaluator) and public app homepage. Homepage availability was checked; resume processing was not tested in this pass. |
| Web-RAG | [Repository README and source tree](https://github.com/alve775/web-rag). Current code uses LlamaIndex; the supplied CV refers to LangChain. The original CV is unchanged. |
| Bangla Sentence Classifier | Owner CV plus [TextLab RUET Space source](https://huggingface.co/spaces/TextLabRUET/Multilingual-Sentence-Classifier/tree/main). Public Space was sleeping when checked; inference was not run. |
| Grocery Shopping Tracker | [Repository](https://github.com/alve775/grocery-tracker). Kept labelled in development; no new live database or native-app verification is claimed. |
| NoorTime | [Repository](https://github.com/alve775/NoorTime). README and prayer-calculation, location, and notification services checked; native builds and notification delivery were not run in this pass. |

Remaining owner input: the final HTTPS production origin (`NEXT_PUBLIC_SITE_URL`).
ORCID is optional. Until the origin is set and the launch checks pass, the export
deliberately remains `noindex, nofollow`. Local verification
does not establish deployed Lighthouse scores or a live portfolio deployment.

Verification for the content and navigation improvements: lint, production export,
all 21 unit tests and 10 export tests passed. These cover internal links, local
project images, citation-author order, the unchanged CV download, indexable
production output without ORCID, and crawl-blocked previews even with an origin.
Browser checks covered the updated homepage and Projects page at 1440, 768, 375,
and 320 px, including visible station labels, the Projects action, image loading,
case-study text, reduced-motion fallback, and keyboard focus at the selected-work
skip destination. No horizontal overflow or JavaScript exceptions were observed.
Chromium emitted font-preload timing warnings during repeated navigation; no
deployed Lighthouse or full accessibility audit is claimed. QA screenshots are in
`output/playwright/` (git-ignored).
