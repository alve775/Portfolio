# Kamruzzaman Khan Alve

<img align="right" width="170" src="public/images/about.jpg" alt="Kamruzzaman Khan Alve">

I’m Alve, a Computer Science and Engineering graduate from Rajshahi University of Engineering and Technology (RUET) in Bangladesh. I’m a member of RUET’s Young Learners’ Research Lab and TextLab RUET.

My research is on Bangla and multilingual natural language processing. I also build the software that puts models to use: a research agent that has to quote its sources, retrieval pipelines, and web apps built on real data.

I’m open to AI engineering and research roles.

[Portfolio](https://portfolio-three-wheat-61.vercel.app/) · [CV (PDF)](public/cv.pdf) · [Google Scholar](https://scholar.google.com/citations?user=Zr2KjyMAAAAJ&hl=en) · [ORCID](https://orcid.org/0009-0003-3846-4644) · [Hugging Face](https://huggingface.co/alveKamruzzaman) · [LinkedIn](https://www.linkedin.com/in/kamruzzaman-khan-alve-10a055227/) · [Email](mailto:kamruzzamanalve@gmail.com)

## Research

- **Bangla sentence types.** First author, IEEE QPAIN 2026. I compared six transformer models on 25,500 annotated Bangla sentences across five sentence types, then published the fine-tuned XLM-R model as a classifier anyone can try. Try it with **তুমি কেমন আছো?** (“How are you?”), an interrogative sentence. [Paper](https://doi.org/10.1109/QPAIN69676.2026.11546339) · [Try the classifier](https://huggingface.co/spaces/TextLabRUET/Multilingual-Sentence-Classifier)
- **Vocabulary difficulty.** Co-author, BEA 2026 Shared Task at ACL. One training pipeline predicts how difficult a word is for learners whose first language is Spanish, German or Mandarin Chinese. [Paper](https://aclanthology.org/2026.bea-1.73/)
- **EEG and ADHD.** Undergraduate thesis. I studied EEG recordings from 121 children and kept each child’s recordings together when splitting the data, so I could test the analysis on children it had never seen during training. [Overview](https://portfolio-three-wheat-61.vercel.app/research/leakage-safe-adhd-eeg-framework/)

## What I build

- **ResearchPilot.** A research agent that answers a question across several papers and shows the passages behind each claim. Every quotation is checked word for word against the stored paper. In its first run against a real model, it found two of the three datasets the two papers share and missed the third, even though that dataset’s name was in a passage it quoted. [See the run](public/images/projects/first-live-run.png) · [GitHub](https://github.com/alve775/ResearchPilot)
- **Ritu.** A crop planner my team, Code_Geass, built for the NASA Space Apps Challenge 2026. I worked with NASA rainfall and soil-moisture data and helped define how Ritu compares crop rotations. Farmers in the Rajshahi region can plan what to grow in each of the three seasons, and when to sow, irrigate and harvest, in Bangla or English. [Try Ritu](https://ritu-three.vercel.app) · [GitHub](https://github.com/alve775/Ritu)
- **Resume Evaluator.** Upload a PDF or Word résumé, see how it scores, review suggested edits, and export the version you want to send. [Try it](https://resume-evaluator-v2.vercel.app) · [GitHub](https://github.com/alve775/Resume-Evaluator)
- **Web-RAG.** A local retrieval pipeline that answers questions about web pages with LlamaIndex, Ollama and ChromaDB, and cites the source URLs. [GitHub](https://github.com/alve775/web-rag)

## Achievements and leadership

- Champion, University Innovation Hub Program, RUET (2024)
- Global Finalist, International Computer Science Competition (ICSC) (2025)
- National Finalist, VLSITHON 2.0 chip-design hackathon (2024)
- National Semifinalist, ICT Olympiad Bangladesh, Season 2 (2024)
- Finalist, Cognizant 2.0 industry case competition (2023)
- Global Ambassador, ICSC (2026)
- Executive Member, RUET Analytical Programming Lab, RUET IoT Club and RUET Debating Club (2023–present)

## Tools I work with

Python, PyTorch, Hugging Face Transformers, scikit-learn, pandas · LlamaIndex, Ollama, ChromaDB · TypeScript, Next.js, React, Cloudflare Workers · Gradio, Hugging Face Spaces, Git, Linux

---

This repository is the source of my portfolio website.

<details>
<summary>Maintaining this site</summary>

Notes for whoever changes this site, including coding agents.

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

The CV download appears when `public/cv.pdf` exists. Update the PDF by hand when the HTML CV changes. The current download is the one-page `Kamruzzaman_Khan_Alve_CV.pdf` (A4, XeLaTeX), rebuilt on 1 December 2026 to add Achievements & Leadership, SHA-256 `732eccec97eba864f79e5d30c39c2bd3b693f118885b66862ba96ce9821d193e`. Its LaTeX source is kept with the owner, outside this repository. The PDF includes a phone number that the website itself does not show.

### Content sources

Check new claims against these sources before publishing them.

| Content | Source |
| --- | --- |
| Identity, education, experience, skills, profiles | The owner-supplied CV. The September 2026 check used `Kamruzzaman_Khan_Alve_Junior_ML_Engineer_CV.pdf`. |
| QPAIN paper | [DOI](https://doi.org/10.1109/QPAIN69676.2026.11546339) and its Crossref record: full title, author order (Alve, Rifat, Rahman, Ahmed), 2026. No superiority claim is made from the small model gap. |
| BEA paper | [ACL Anthology](https://aclanthology.org/2026.bea-1.73/) and its BibTeX. The published title keeps the team name “Failure”; the authors are Hossain and Alve, in that order. |
| Undergraduate thesis | The RUET thesis source. The supervisor is credited separately from authorship, and the overview is labelled a summary. The later journal rerun is not presented as a published result. |
| ResearchPilot | [README](https://github.com/alve775/ResearchPilot#readme) and [portfolio notes](https://github.com/alve775/ResearchPilot/blob/main/docs/portfolio.md). The first run against a real model (Groq) found two of the three datasets both papers use, NQ and MS-MARCO. It missed HotpotQA, even though HotpotQA appeared in a passage it quoted. The screenshot is `public/images/projects/first-live-run.png`. |
| Ritu | [README](https://github.com/alve775/Ritu#readme). Team Code_Geass, NASA Space Apps Challenge 2026. Alve’s contribution uses the team’s published credit. The screenshot `ritu-live-demo.jpg` was captured on 30 November 2026 from the [live demo](https://ritu-three.vercel.app). |
| Resume Evaluator | [Repository](https://github.com/alve775/Resume-Evaluator) and the public app. The screenshot was captured on 8 September 2026. |
| Bangla Sentence Classifier | The owner’s CV and the [TextLab RUET Space](https://huggingface.co/spaces/TextLabRUET/Multilingual-Sentence-Classifier). The free Space sleeps when idle, so a visitor may wait while it wakes. |
| Web-RAG, Grocery Shopping Tracker, NoorTime | Their repositories. Grocery Shopping Tracker stays labelled as in development. |
| About achievements and leadership | Supplied by the owner on 30 November 2026, with the years for each entry. |
| About portrait | Supplied by the owner. It is shown uncropped, and its EXIF and GPS metadata are stripped. |

### Deployment

Build with `npm run build` and serve `out/` on Vercel or another static host that preserves directory indexes and trailing slashes. Set `NEXT_PUBLIC_SITE_URL` to the final public HTTPS origin at build time. An invalid origin fails the build. The public site link above comes from the supplied CV.

Indexing requires a valid origin, a valid email and at least one usable profile, at least one public paper, the CV PDF, and a build outside Vercel preview mode. Until all conditions pass, pages emit `noindex, nofollow`, robots disallows crawling, and the sitemap has no public URLs. The Open Graph image is linked when a valid origin exists. On other preview hosts, set `VERCEL_ENV=preview` or omit the production origin.

The test suite uses `PORTFOLIO_CONTENT_DIR` and `PORTFOLIO_CV_PATH` for isolated fixtures. Leave those variables and the authoring override `PORTFOLIO_INCLUDE_DRAFTS` unset in production.

</details>
