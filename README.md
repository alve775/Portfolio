# Kamruzzaman Khan Alve

Hi, I’m Alve. I live in Manikganj, Bangladesh, and I studied Computer Science and Engineering at Rajshahi University of Engineering and Technology (RUET). I’m a member of RUET’s Young Learners’ Research Lab, where I work on Bangla and multilingual natural language processing.

[Visit my portfolio](https://portfolio-three-wheat-61.vercel.app/) · [Read my CV (PDF)](public/cv.pdf) · [Find my papers on Google Scholar](https://scholar.google.com/citations?user=Zr2KjyMAAAAJ&hl=en)

## What I’m building

**ResearchPilot** lets me ask a question across several papers and open the passages behind its answer. In its first local run, I asked which datasets two papers had in common. It found two and missed a third whose name was right there in a passage it quoted. [See the answer and its sources](public/images/projects/first-live-run.png) · [ResearchPilot on GitHub](https://github.com/alve775/ResearchPilot)

**Ritu** is the crop planner my team, Code_Geass, built for the NASA Space Apps Challenge 2026. I worked with NASA rainfall and soil-moisture data and helped define how Ritu compares crop rotations. Farmers in the Rajshahi region can use it to plan when to sow, irrigate, and harvest across three seasons, in Bangla or English. [Try Ritu](https://ritu-three.vercel.app) · [Ritu on GitHub](https://github.com/alve775/Ritu)

**Resume Evaluator** is a tool I built for revising a résumé. You can upload a PDF or Word document, see how the tool scored it, review suggested edits, and export the version you want to send. [Try Resume Evaluator](https://resume-evaluator-v2.vercel.app)

## My research

- **Bangla sentence types.** I was first author on our IEEE QPAIN 2026 paper comparing six language models on a dataset of 25,500 annotated Bangla sentences. To try the task yourself, enter **তুমি কেমন আছো?** (“How are you?”) in our classifier. It’s an example of an interrogative, one of the five sentence types we studied. [Read the paper](https://doi.org/10.1109/QPAIN69676.2026.11546339) · [Try the classifier](https://huggingface.co/spaces/TextLabRUET/Multilingual-Sentence-Classifier)
- **Vocabulary difficulty.** I co-authored a BEA 2026 shared-task paper on predicting how difficult a word is for a learner. We used one training pipeline for learners whose first language was Spanish, German, or Mandarin Chinese. [Read the paper on ACL Anthology](https://aclanthology.org/2026.bea-1.73/)
- **EEG and ADHD.** For my undergraduate thesis, I studied patterns in EEG recordings from 121 children. I kept each child’s recordings together when splitting the data, so I could test the analysis on participants it had never seen during training. [Read my thesis overview](https://portfolio-three-wheat-61.vercel.app/research/leakage-safe-adhd-eeg-framework/)

I’m open to AI engineering and research roles. If you’re working on Bangla NLP or tools for reading research papers, I’d be glad to hear from you. [Email me](mailto:kamruzzamanalve@gmail.com) · [LinkedIn](https://www.linkedin.com/in/kamruzzaman-khan-alve-10a055227/)

---

<details>
<summary>Maintaining this portfolio website</summary>

### Run and test locally

The site uses Next.js 16, React 19, strict TypeScript, and Tailwind CSS 4. It exports static files to `out/`. The build uses webpack. MDX is parsed with `gray-matter`, validated with Zod, and rendered with `next-mdx-remote/rsc`.

```bash
npm install
npm run dev
```

Open `http://localhost:3101`. Using the dedicated port avoids service workers left by other apps on port 3000.

Before committing or deploying, run both checks.

```bash
npm run lint
npm test
```

The suite runs unit tests, builds the normal preview, exercises paper and note detail routes with production fixtures, and checks crawl blocking on a preview with a configured origin. It restores the normal local export afterward. To serve a fresh static build, run `npm run build` followed by `npm start` and open `http://127.0.0.1:4173`. The preview server requires Python 3.

### Content model and publishing gate

Each `.mdx` filename in `src/content/` becomes its permanent URL slug. To add an entry, start with the corresponding example in `tests/fixtures/content/`, choose a stable lowercase filename, and keep `draft: true` while editing.

| Collection | Required frontmatter | Additional fields and behavior |
| --- | --- | --- |
| `papers/` | `title`, `authors`, `venue`, `year`, `status`, `role`, `abstract`, `takeaway`, `draft`, `order` | Preserve published author order. Status is `published`, `accepted`, `in-progress`, or `thesis`. Role is `lead-author` or `co-author`. Optional fields include `pdfUrl`, `codeUrl`, `bibtex`, and `abstractLabel` (`as submitted` by default, or `summary`). Theses use institutional metadata. Only complete, nonempty paper bodies render. |
| `projects/` | `title`, `problem`, `approach`, `result`, `stack`, `repoUrl`, `status`, `draft`, `order` | Status is `live`, `complete`, `archived`, or `wip`. Use `complete` for finished source-only work. Optional fields include `liveUrl`, `tags`, `image` (`src`, `alt`, `caption`, `width`, `height`), and `caseStudy` (`contribution`, `decision`, `limitation`). Engineering notes use the case study. Cards use frontmatter only. |
| `notes/` | `title`, ISO `date`, `summary`, `draft` | Notes require a complete, nonempty MDX body and appear newest first. An empty collection is omitted from navigation. |

Set `draft: false` only after checking the claims and links. Public frontmatter must be complete and free of unresolved placeholders. Keep missing facts marked in source. Draft and incomplete records are excluded from public lists, detail routes, navigation data, metadata, and the sitemap. Malformed frontmatter fails the build with the filename. Keep fixture content out of the public collections. Paper takeaways must follow the source, and project performance figures require a named dataset and evaluation protocol.

The homepage features the first three public projects by `order`. The Projects page lists all seven. Three have `live` status, four have the `ai` tag, three have `web`, and two have `mobile`. The four screenshots in `public/images/projects/` are `first-live-run.png`, `ritu-live-demo.jpg`, `resume-evaluator.jpg`, and `bangla-sentence-classifier.jpg`.

### About and CV

`src/lib/site.ts` is the single source for identity, interface copy, contact details, and profile URLs. `aboutContent` holds the introduction, facts, capabilities, achievements, and leadership. Capability proof links resolve from published paper and project slugs. About and the HTML CV share achievements and leadership, omit incomplete entries, and read publications from published paper records. `cvContent` supplies education, experience, skills, and the ordered project slugs.

The optional portrait is `public/images/about.jpg`. Show the full 3:4 image beside the introduction, strip EXIF and GPS metadata, and keep the dimensions in `src/app/about/page.tsx` in step with the image. Without a portrait, the introduction uses the full width.

The CV download appears when `public/cv.pdf` exists. Update the PDF by hand when the HTML CV changes, including Achievements and Leadership. The current download is `Kamruzzaman_Khan_Alve_AI_Engineer_CV.pdf`, SHA-256 `ea5c9807cfac3caf2021abe3bd7519f35b67c5810d2b336fcd165af8a0cca8c2`.

### Deployment

Build with `npm run build` and serve `out/` on Vercel or another static host that preserves directory indexes and trailing slashes. Set `NEXT_PUBLIC_SITE_URL` to the final public HTTPS origin at build time. An invalid origin fails the build. The public site link above comes from the supplied CV.

Indexing requires a valid origin, a valid email and at least one usable profile, at least one public paper, the CV PDF, and a build outside Vercel preview mode. Until all conditions pass, pages emit `noindex, nofollow`, robots disallows crawling, and the sitemap has no public URLs. The Open Graph image is linked when a valid origin exists. On other preview hosts, set `VERCEL_ENV=preview` or omit the production origin.

The test suite uses `PORTFOLIO_CONTENT_DIR` and `PORTFOLIO_CV_PATH` for isolated fixtures. Leave those variables and the authoring override `PORTFOLIO_INCLUDE_DRAFTS` unset in production.

</details>
