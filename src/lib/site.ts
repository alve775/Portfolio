/**
 * Single source of truth for identity, URLs and socials.
 *
 * Every component imports from here. This is the mechanism that guarantees the
 * owner's name renders byte-identically on every page. Do not hardcode the name,
 * the tagline, or any social URL anywhere else in the codebase.
 */

import {
  asPublicEmail,
  asPublicHttpsUrl,
  containsUnresolved,
  resolveProductionOrigin,
} from './site-validation.ts';

export const productionOrigin = resolveProductionOrigin(
  process.env.NEXT_PUBLIC_SITE_URL,
);

/**
 * Positioning sentence. Draft 3 is the working default per the brief.
 * Alternatives supplied by the owner, kept here for a later decision:
 *
 *   1. AI engineer and researcher working on low-resource Bangla NLP and
 *      adversarial robustness in biometric systems.
 *   2. Final-year CSE student at RUET publishing on multilingual language models
 *      and building the systems that deploy them.
 *   4. Researcher in low-resource language modeling and presentation attack
 *      detection, with published work at ACL and IEEE venues.
 *   5. Bangla NLP and biometric security research, plus the unglamorous
 *      engineering that gets a model into production.
 */
const POSITIONING =
  'I do research in Bangla and multilingual NLP, and I build the software that puts it to use.';

/** Updated from the owner-supplied September 2026 CV. */
const BIO =
  "I'm a Computer Science and Engineering graduate from Rajshahi University of Engineering and Technology in Bangladesh. My research focuses on Bangla and multilingual NLP: I have two peer-reviewed papers, and from 2024 to 2026 I was an Executive Member of RUET's Young Learners' Research Lab. My undergraduate thesis develops a leakage-safe ADHD EEG framework built on subject-level validation, so the same participant never appears in both training and testing. Outside research, I build web apps, mobile apps, and local AI tools, from resume review to private search over saved websites.";

export const site = {
  /** Canonical name string. Byte-identical everywhere on the site. */
  name: 'Kamruzzaman Khan Alve',
  url: productionOrigin?.href ?? null,
  positioning: POSITIONING,
  bio: BIO,
  affiliation: 'Rajshahi University of Engineering and Technology',
  affiliationShort: 'RUET',
  location: 'Manikganj, Bangladesh',
  chrome: {
    skipToContent: 'Skip to content',
    navigationLabel: 'Sections',
    emailLabel: 'Email',
    navigation: [
      { href: '/projects/', label: 'Projects' },
      { href: '/research/', label: 'Research' },
      { href: '/notes/', label: 'Notes' },
      { href: '/cv/', label: 'CV' },
      { href: '/about/', label: 'About' },
    ],
  },
  /** Swap for an institutional address if you would rather publish that one. */
  email: 'kamruzzamanalve@gmail.com',
  socials: {
    github: 'https://github.com/alve775',
    scholar: 'https://scholar.google.com/citations?user=Zr2KjyMAAAAJ&hl=en',
    huggingface: 'https://huggingface.co/alveKamruzzaman',
    orcid: null, // Optional; add a verified profile if one becomes available.
    linkedin: 'https://www.linkedin.com/in/kamruzzaman-khan-alve-10a055227/',
  },
} as const;

export const publicEmail = asPublicEmail(site.email);
export const emailHref = publicEmail ? `mailto:${publicEmail}` : null;

export const publicProfiles = [
  ['GitHub', site.socials.github],
  ['Google Scholar', site.socials.scholar],
  ['HuggingFace', site.socials.huggingface],
  ['ORCID', site.socials.orcid],
  ['LinkedIn', site.socials.linkedin],
] as const;

export const usableProfiles = publicProfiles.flatMap(([label, raw]) => {
  const href = asPublicHttpsUrl(raw);
  return href ? [{ label, href }] : [];
});

export type Site = typeof site;

const qpainSlug = 'bangla-sentence-type-classification';
const thesisProof = { kind: 'paper', slug: 'leakage-safe-adhd-eeg-framework', label: 'EEG thesis' } as const;

export const aboutContent = {
  title: 'About',
  label: 'ABOUT',
  qualification: `B.SC. CSE · ${site.affiliation.toUpperCase()} · BANGLADESH`,
  intro: [
    "From 2024 to 2026, I was an Executive Member of RUET's Young Learners' Research Lab, where I focused on natural language processing for Bangla and other languages.",
    'My undergraduate thesis develops a leakage-safe ADHD EEG framework built on subject-level validation, so the same participant never appears in both training and testing. Outside research, I build the software that puts models to use: evidence-checked research agents, NASA-data planning tools, web apps and local AI tools.',
  ],
  glance: 'At a glance',
  facts: [
    { label: 'BASED IN', value: site.location },
    { label: 'FOCUS', value: 'Bangla and multilingual NLP, RAG and agent systems' },
    { label: 'LABS', value: "Young Learners' Research Lab, TextLab RUET" },
    { label: 'NOW', value: 'Open to AI engineering and research roles' },
  ],
  profileLinks: usableProfiles,
  capabilitiesHeading: 'What I can do',
  toolsLabel: 'Tools',
  proofLabel: 'PROOF',
  capabilities: [
    {
      title: 'Model training and evaluation',
      description: "Fine-tune and benchmark Transformer models for low-resource languages, and design evaluations that don't leak: stratified splits, cross-validation, subject-level validation, bootstrap and permutation testing.",
      tools: ['PyTorch', 'Hugging Face Transformers', 'scikit-learn', 'XLM-R', 'BanglaBERT'],
      proof: [
        { kind: 'paper', slug: qpainSlug, label: 'IEEE QPAIN paper' },
        { kind: 'live', slug: 'bangla-sentence-classifier', label: 'Live Bangla classifier' },
        thesisProof,
      ],
    },
    {
      title: 'LLM and agent systems',
      description: 'Design RAG pipelines and tool-calling agents that cite only what they retrieved, with quote verification, context and token budgets, and recovery from rate limits and bad tool calls.',
      tools: ['RAG', 'LangChain', 'LlamaIndex', 'Ollama', 'ChromaDB', 'Groq'],
      proof: [
        { kind: 'project', slug: 'researchpilot', label: 'ResearchPilot' },
        { kind: 'project', slug: 'web-rag', label: 'Web-RAG' },
      ],
    },
    {
      title: 'Full-stack deployment',
      description: 'Turn research into deployed products: web apps, APIs and mobile apps in TypeScript, with tests and CI, so other people can actually use the model.',
      tools: ['TypeScript', 'Next.js', 'React Native', 'Cloudflare Workers', 'Gradio', 'REST APIs'],
      proof: [
        { kind: 'live', slug: 'ritu', label: 'Ritu (live)' },
        { kind: 'live', slug: 'resume-evaluator', label: 'Resume Evaluator (live)' },
        { kind: 'project', slug: 'noortime', label: 'NoorTime' },
      ],
    },
    {
      title: 'Data pipelines',
      description: 'Clean, summarise and model data from very different sources: NASA satellite rainfall and soil moisture, EEG signals, and a 25,500-sentence Bangla corpus.',
      tools: ['pandas', 'NumPy', 'NASA Earthdata', 'Python'],
      proof: [
        { kind: 'project', slug: 'ritu', label: 'Ritu' },
        { kind: 'paper', slug: qpainSlug, label: 'Bangla dataset' },
        thesisProof,
      ],
    },
  ],
  achievements: [
    {
      result: 'CHAMPION',
      name: 'University Innovation Hub Program (UIHP), RUET Cohort-5',
      description: 'Won first place in the pre-seed round, pitching a food-delivery venture to a judging panel.',
      year: 2024,
    },
    {
      result: 'GLOBAL FINALIST',
      name: 'International Computer Science Competition (ICSC)',
      description: 'Reached the global final round.',
      year: 2025,
    },
    {
      result: 'NATIONAL FINALIST',
      name: 'VLSITHON 2.0',
      description: 'National HDL/RTL chip-design hackathon, Battle of RTL Design Engineers.',
      year: 2024,
    },
    {
      result: 'FINALIST',
      name: 'Cognizant 2.0',
      description: 'Intra-RUET industry case competition.',
      year: 2023,
    },
    {
      result: 'NATIONAL SEMIFINALIST',
      name: 'ICT Olympiad Bangladesh, Season 2',
      description: 'Reached the national semifinals.',
      year: 2024,
    },
    {
      result: 'TEAM BUILD',
      name: 'NASA Space Apps Challenge',
      description: 'Built Ritu, a NASA-data crop planner, with team Code_Geass.',
      year: 2026,
    },
  ].filter((record) => !containsUnresolved(record)),
  leadership: [
    {
      role: 'GLOBAL AMBASSADOR',
      organisation: 'ICSC',
      description: 'Selected to represent the International Computer Science Competition',
      year: 2026,
    },
    {
      role: 'EXECUTIVE MEMBER',
      organisation: 'RUET Analytical Programming Lab',
      description: 'Runs competitive-programming sessions and mentors junior members',
      year: '2023–present',
    },
    {
      role: 'EXECUTIVE MEMBER',
      organisation: 'RUET IoT Club and Debating Club',
      description: 'Embedded-systems workshops and inter-university debating',
      year: '2023–present',
    },
  ].filter((record) => !containsUnresolved(record)),
} as const;

/** Interface copy for the approved redesign, shared by server and client views. */
export const copy = {
  projectDescription: `Selected engineering projects by ${site.name}.`,
  researchDescription: `Research by ${site.name}.`,
  cvDescription: `Curriculum vitae for ${site.name}.`,
  notesDescription: `Research and engineering notes by ${site.name}.`,
  projectsLead:
    'Browse the projects by platform, explore the source, or open a live app.',
  researchLead:
    'Peer-reviewed NLP publications and undergraduate research in EEG analysis. Each record leads with the result, then says what it does not show.',
  technicalSkills: 'Technical skills',
  education: 'Education',
  experience: 'Experience',
  publications: 'Publications',
  achievements: 'Achievements',
  leadership: 'Leadership',
  download: 'Download PDF',
  cgpa: 'CGPA',
  thesisShort: 'thesis',
  sentences: 'sentences',
  encoders: 'encoders',
  peerReviewed: 'peer-reviewed',
  leadAuthor: 'lead author',
  filterProjects: 'Filter projects',
  selectedProjects: 'Selected projects',
  selectedResearch: 'Selected research',
  selectedWork: 'Selected work',
  profile: 'Profile',
  supervisedBy: 'supervised by',
  projects: 'Projects',
  research: 'Research',
  cv: 'Curriculum vitae',
  notes: 'Notes',
  emptyProjects: 'No verified projects are published yet.',
  emptyResearch: 'No verified research entries are published yet.',
  emptyNotes: 'No notes are published yet.',
  record: 'record',
  records: 'records',
  allSource: 'All open source',
  problem: 'Problem',
  approach: 'Approach',
  result: 'Result',
  repository: 'Repository',
  openLive: 'Open live',
  statuses: {
    live: 'Live',
    complete: 'Complete',
    archived: 'Archived',
    wip: 'In development',
  },
  engineeringNotes: 'Engineering notes',
  hideNotes: 'Hide engineering notes',
  contribution: 'My contribution',
  decision: 'Key decision',
  limitation: 'Limitation',
  shows: 'What this shows',
  abstract: 'Abstract',
  overview: 'Overview',
  cite: 'Cite',
  bibtex: 'BibTeX',
  copyBibtex: 'Copy BibTeX',
  copied: 'Copied',
  copyError: 'Copy failed. Select and copy the citation below.',
  paperDoi: 'Read the paper (DOI)',
  links: 'Links',
  paper: 'Read the paper',
  code: 'Code',
  allResearch: 'All research',
  allProjects: 'All projects',
  next: 'Next record',
  previous: 'Previous record',
  published: 'Published',
  accepted: 'Accepted',
  publishedAccepted: 'Published and accepted',
  thesis: 'Undergraduate thesis',
  inProgress: 'In progress',
  modelResults: 'Test accuracy by model',
  monolingual: 'Monolingual',
  multilingual: 'Multilingual',
  modelCaveat:
    'Same test split and hyperparameters for all six models. The top four lie within 0.08 percentage points of each other.',
  filters: [
    { id: 'all', label: 'All' },
    { id: 'live', label: 'Live' },
    { id: 'ai', label: 'AI & NLP' },
    { id: 'web', label: 'Web' },
    { id: 'mobile', label: 'Mobile' },
  ],
  of: 'of',
  summary: 'Summary',
  note: 'Note',
  publishedNotes: 'Published notes',
} as const;

export const cvContent = {
  title: 'Bangla & Multilingual NLP · Transformers',
  profile:
    'CSE graduate from RUET with a CGPA of 3.71/4.00, two peer-reviewed NLP publications, and hands-on experience fine-tuning and evaluating Transformer models. My work includes Bangla sentence classification, local retrieval pipelines, and leakage-safe machine learning experiments.',
  degree: 'B.Sc. in Computer Science and Engineering',
  dates: '2022–2026',
  cgpa: '3.71',
  cgpaMax: '4.00',
  projectSlugs: ['bangla-sentence-classifier', 'web-rag', 'resume-evaluator'],
  skills: [
    {
      label: 'Machine learning & NLP',
      items: [
        'Python',
        'PyTorch',
        'Hugging Face Transformers',
        'scikit-learn',
        'XLM-R',
        'BanglaBERT',
        'SahajBERT',
        'mBERT',
        'fine-tuning',
        'text classification',
      ],
    },
    {
      label: 'LLMs & retrieval',
      items: [
        'LangChain',
        'Ollama',
        'ChromaDB',
        'embeddings',
        'RAG',
        'local LLM pipelines',
      ],
    },
    {
      label: 'Evaluation & data',
      items: [
        'pandas',
        'NumPy',
        'preprocessing',
        'stratified splitting',
        'cross-validation',
        'benchmarking',
        'failure analysis',
        'bootstrap & permutation testing',
      ],
    },
    {
      label: 'Engineering',
      items: [
        'Git',
        'Linux',
        'Jupyter',
        'Gradio',
        'REST APIs',
        'JavaScript',
        'TypeScript',
        'Next.js',
      ],
    },
  ],
  experience: [
    {
      role: 'Independent NLP research',
      org: 'Bangla & multilingual NLP',
      dates: '2024–present',
      body: 'Benchmarked six monolingual and multilingual Transformer encoders on a 25,500-sentence, five-class Bangla dataset and deployed an XLM-R classifier on Hugging Face. Co-developed a unified vocabulary-difficulty prediction pipeline for three L1 groups in the BEA 2026 Shared Task.',
    },
    {
      role: 'Executive member',
      org: "Young Learners' Research Lab, RUET",
      dates: '2024–2026',
      body: 'Collaborative AI/NLP research, seminars, and experiment review under faculty supervision, spanning low-resource NLP and biomedical machine learning.',
    },
    {
      role: 'Undergraduate thesis · ADHD EEG analysis',
      org: 'RUET CSE',
      dates: '2025–2026',
      body: 'Designed subject-level evaluation to investigate participant leakage and confounding, using nested cross-validation and statistical resampling.',
    },
    {
      role: 'Industrial trainee',
      org: 'Code Studio',
      dates: '2025',
      body: 'Requirements analysis, debugging, Git-based collaboration, documentation, and software delivery workflows.',
    },
  ],
} as const;

export const notFoundCopy = {
  label: 'Error 404 · Signal lost',
  title: 'This route is off the map',
  body: `The page you tried to reach does not exist. It may have been renamed, or it was never published. Everything public is reachable from the ${site.name} homepage.`,
  action: 'Back to the constellation',
  stray: 'You?',
} as const;

export const paperCopy = {
  status: {
    published: 'published',
    accepted: 'accepted',
    'in-progress': 'in progress',
    thesis: 'undergraduate thesis',
  },
  role: { 'lead-author': 'lead author', 'co-author': 'co-author' },
  area: {
    security: 'Security',
    language: 'Language',
    eeg: 'EEG',
    research: 'Research',
  },
  kind: { thesis: 'THESIS', inProgress: 'IN PROGRESS', paper: 'PAPER' },
  author: 'author',
} as const;

export const homeCopy = {
  classifierNode: 'Bangla classifier',
  thesisNode: 'EEG thesis',
  constellation: 'Work constellation',
  skipWork: 'Skip to selected work',
  choose: 'Scroll, or choose a station.',
  station: 'Station',
  viewCv: 'View CV',
  viewProjects: 'View projects',
  viewAgent: 'View ResearchPilot on GitHub',
  tryClassifier: 'Try the classifier',
  readResearch: 'Read the research',
  stationLabels: ['Identity', 'Projects', 'AI/ML', 'Research', 'Contact'],
  projectTitle: 'Engineering projects',
  projectBody:
    'A research agent, a crop planner built on NASA data, web and mobile apps, and local AI tools.',
  aiBody:
    'Ask the agent a question about your papers. It searches for passages, checks each quotation against the text, and links you to the page so you can judge the claim.',
  researchTitle: 'Evaluation comes first',
  researchHeroTitle: 'Evaluation\ncomes first',
  researchBody:
    'Two peer-reviewed NLP papers, at IEEE QPAIN and the BEA workshop at ACL. My thesis develops a leakage-safe ADHD EEG framework using subject-level validation, so no participant appears in both training and testing.',
  contactTitle: "Let's talk",
  contactBody: 'Research, engineering or collaboration: my inbox is open.',
} as const;
