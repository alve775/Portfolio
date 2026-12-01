import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { aboutContent } from '../src/lib/site.ts';

const root = process.cwd();
const out = path.join(root, 'out');
const unresolved = ['{{', 'TO', 'DO'].join('');
const requiredPages = [
  'index.html',
  'research/index.html',
  'projects/index.html',
  'notes/index.html',
  'cv/index.html',
  'about/index.html',
];
const selectedProjectTitles = ['ResearchPilot', 'Ritu', 'Resume Evaluator'];

function exportedTarget(href) {
  const pathname = href.split(/[?#]/, 1)[0];
  if (pathname === '/') return path.join(out, 'index.html');
  if (pathname.startsWith('/_next/') || path.extname(pathname)) {
    return path.join(out, pathname.slice(1));
  }
  return path.join(out, pathname.slice(1), 'index.html');
}

async function collectFiles(directory, accept) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectFiles(target, accept);
      return accept(target) ? [target] : [];
    }),
  );
  return nested.flat();
}

function runBuild(extraEnv = {}) {
  const env = { ...process.env, ...extraEnv };
  for (const key of ['PORTFOLIO_CONTENT_DIR', 'PORTFOLIO_CV_PATH', 'PORTFOLIO_INCLUDE_DRAFTS', 'NEXT_PUBLIC_SITE_URL', 'VERCEL_ENV']) {
    if (!Object.hasOwn(extraEnv, key)) delete env[key];
  }

  const result = spawnSync('npm', ['run', 'build'], {
    cwd: root,
    env,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.doesNotMatch(`${result.stdout}\n${result.stderr}`, /metadataBase property .* is not set/);
}

test('preview root contains no unresolved public values and is not indexable', async () => {
  const html = await readFile(path.join(out, 'index.html'), 'utf8');
  assert.equal(html.includes(unresolved), false, 'root HTML leaked an unresolved marker');
  assert.equal(html.includes('todo.invalid'), false, 'root HTML leaked the invalid placeholder origin');
  assert.equal(html.includes('http://localhost'), false, 'root HTML leaked a fallback origin');
  assert.doesNotMatch(html, /property="og:image"/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);

  for (const match of html.matchAll(
    /<script type="application\/ld\+json">([^<]+)<\/script>/g,
  )) {
    assert.doesNotThrow(() => JSON.parse(match[1]));
  }
});

test('exports the accessible station hero and real selected-work destinations', async () => {
  const html = await readFile(path.join(out, 'index.html'), 'utf8');
  const ids = ['identity', 'projects', 'ai', 'research', 'contact'];
  const positions = ids.map(id => html.indexOf(`id="station-${id}"`));
  assert.ok(positions.every(position => position >= 0));
  assert.deepEqual([...positions].sort((a,b)=>a-b), positions);
  assert.match(html, /data-station-hero/);
  assert.match(html, /starfield-strong/);
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1);
  // Scroll chooses the station (no timer), so there is no automatic change to pause.
  assert.match(html, /Scroll, or choose a station\./);
  assert.doesNotMatch(html, /automatic station changes/);
  assert.match(html, /data-scroll-driven="false"/, 'the exported hero must start unpinned for no-JS visitors');
  assert.match(html, /<noscript>/);
  assert.match(html, /id="selected-work" tabindex="-1"/);
  for (const id of ids) assert.ok(html.includes(`aria-controls="station-${id}"`));
  for (const href of ['/cv/', '/projects/', '/research/', '#selected-work']) assert.ok(html.includes(`href="${href}"`));
  const aiStation = html.match(/<article id="station-ai"[^>]*>([\s\S]*?)<\/article>/)[1];
  assert.match(aiStation, /<h2[^>]*>ResearchPilot<\/h2>/);
  assert.match(aiStation, /href="https:\/\/github\.com\/alve775\/ResearchPilot"/);
  assert.match(aiStation, /href="https:\/\/huggingface\.co\/spaces\/TextLabRUET\/Multilingual-Sentence-Classifier"[^>]*>Try the classifier/);
  const projectStation = html.match(/<article id="station-projects"[^>]*>([\s\S]*?)<\/article>/)[1].replaceAll('<!-- -->', '');
  assert.deepEqual([...projectStation.matchAll(/<li>([^<]+?) <span>/g)].map(m => m[1]), selectedProjectTitles);
  const selectedWork = html.match(/<section data-project-index[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.deepEqual([...selectedWork.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m => m[1]), selectedProjectTitles);
  assert.match(selectedWork, /src="\/images\/projects\/first-live-run\.png"/);
  assert.match(selectedWork, /src="\/images\/projects\/ritu-live-demo\.jpg"/);
  const nodeLabels = [...html.matchAll(/<text\b[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
  for (const label of ['ResearchPilot', 'Ritu', 'Bangla classifier', 'EEG thesis']) {
    assert.ok(nodeLabels.includes(label), label);
  }
  assert.match(html, /97.61%/);
  assert.match(html, /5,100-sentence test split/);
});

test('presents a hybrid professional journey with projects before research', async () => {
  const html = await readFile(path.join(out, 'index.html'), 'utf8');
  const projectsPosition = html.indexOf('data-project-index');
  const researchPosition = html.indexOf('data-research-index');
  const projectsNavPosition = html.indexOf('href="/projects/"');
  const researchNavPosition = html.indexOf('href="/research/"');

  assert.match(html, /aria-controls="station-projects"/);
  assert.match(html, /aria-controls="station-ai"/);
  assert.match(html, /aria-controls="station-research"/);
  assert.deepEqual(projectsPosition >= 0, true, 'the landing page should include projects');
  assert.deepEqual(researchPosition >= 0, true, 'the landing page should include research');
  assert.deepEqual(
    projectsPosition < researchPosition,
    true,
    'projects should appear before research in the landing-page proof sections',
  );
  assert.deepEqual(
    projectsNavPosition < researchNavPosition,
    true,
    'projects should appear before research in the global navigation',
  );
});

test('presents the undergraduate thesis as leakage-safe ADHD EEG research', async () => {
  const html = await readFile(path.join(out, 'index.html'), 'utf8');

  assert.match(html, /leakage-safe ADHD EEG framework/i);
  assert.match(html, /subject-level validation/);
  assert.doesNotMatch(
    html,
    /undergraduate thesis on adversarial robustness in fingerprint presentation attack detection/i,
  );
});

test('exports preview-safe discovery artifacts', async () => {
  for (const relative of ['robots.txt', 'sitemap.xml', 'opengraph-image.png']) {
    await assert.doesNotReject(access(path.join(out, relative)));
  }

  const robots = await readFile(path.join(out, 'robots.txt'), 'utf8');
  const sitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
  const image = await readFile(path.join(out, 'opengraph-image.png'));
  assert.match(robots, /Disallow: \/(?:\r?\n|$)/);
  assert.doesNotMatch(sitemap, /<url>/);
  assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});

test('exports a shared decorative starfield and content-backed navigation on every page', async () => {
  let firstField;
  for (const relative of [...requiredPages, '404.html', 'research/bangla-sentence-type-classification/index.html']) {
    const html = await readFile(path.join(out, relative), 'utf8');
    const fields = [...html.matchAll(/<div class="starfield starfield-soft" aria-hidden="true">([\s\S]*?)<\/div>/g)];
    assert.equal(fields.length, 1, `${relative} must contain exactly one shared field`);
    const field = fields[0][1];
    assert.equal((field.match(/class="starfield-star"/g) ?? []).length, 40);
    firstField ??= field;
    assert.equal(field, firstField, `${relative} must use the same deterministic positions`);
    assert.match(html, /href="#main" class="skip-link">Skip to content<\/a>/);
    assert.match(html, /<main id="main" tabindex="-1"/);
    const header = html.match(/<header class="site-header">([\s\S]*?)<\/header>/)?.[1] ?? '';
    assert.doesNotMatch(header, /href="\/notes\/"/, 'empty notes stay out of navigation');
    assert.match(header, /<a(?=[^>]*class="site-brand")(?=[^>]*href="\/")/);
    assert.match(header, /href="\/cv\/"[^>]*>CV<\/a>[\s\S]*href="\/about\/"[^>]*>About<\/a>/);
    if (relative.startsWith('research/')) {
      assert.match(header, /<a(?=[^>]*href="\/research\/")(?=[^>]*aria-current="page")/);
    }
    const footer = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/)?.[1] ?? '';
    assert.match(footer, /Kamruzzaman Khan Alve/);
    assert.match(footer, /RUET.*Manikganj, Bangladesh/);
    assert.equal((footer.match(/target="_blank"/g) ?? []).length, 4);
    assert.equal((footer.match(/rel="me noopener noreferrer"/g) ?? []).length, 5);
    assert.doesNotMatch(html, /<link[^>]+href="https:\/\/fonts\.(googleapis|gstatic)\.com/);
  }
});

test('exports the About profile, all six achievements and working proof links', async () => {
  const html = await readFile(path.join(out, 'about/index.html'), 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.match(html, /<a(?=[^>]*href="\/about\/")(?=[^>]*aria-current="page")[^>]*>About<\/a>/);
  assert.match(main, /<h1>About<\/h1>/);
  assert.match(main, /<p class="label">ABOUT<\/p>/);
  assert.doesNotMatch(main, /STATION 06/i);
  assert.doesNotMatch(main, /href="\/research\/"/);
  assert.match(main, /<section[^>]*aria-label="At a glance"[^>]*>\s*<dl>/);
  assert.match(main, /<dt[^>]*>BASED IN<\/dt><dd>Manikganj, Bangladesh<\/dd>/);
  assert.doesNotMatch(main, /<aside\b/);
  assert.doesNotMatch(main, /\[YOUR PHOTO\]|Research that ships\./);
  const hasPhoto = (await readdir(path.join(root, 'public/images'))).includes('about.jpg');
  assert.equal(main.includes('src="/images/about.jpg"'), hasPhoto);
  if (hasPhoto) {
    const photo = main.match(/<img\b[^>]*src="\/images\/about\.jpg"[^>]*>/)[0];
    assert.doesNotMatch(photo, /loading="lazy"/, 'the photo is above the fold');
  }
  assert.equal((main.match(/<article\b/g) ?? []).length, 4);

  const achievements = main.match(/<section aria-labelledby="achievements">([\s\S]*?)<\/section>/)[1];
  const rows = [...achievements.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  assert.deepEqual(rows.map(row => row.match(/<h3>([^<]+)<\/h3>/)[1]), [
    'University Innovation Hub Program (UIHP), RUET Cohort-5',
    'International Computer Science Competition (ICSC)',
    'VLSITHON 2.0', 'Cognizant 2.0', 'ICT Olympiad Bangladesh, Season 2',
    'NASA Space Apps Challenge',
  ]);
  assert.deepEqual(rows.map(row => row.match(/<time[^>]*>(\d{4})<\/time>/)[1]),
    ['2024', '2025', '2024', '2023', '2024', '2026']);
  const leadership = main.match(/<section aria-labelledby="leadership">([\s\S]*?)<\/section>/)[1];
  assert.match(leadership, /<h2 id="leadership">Leadership<\/h2>/);
  const roles = [...leadership.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, row]) =>
    row.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  assert.deepEqual(roles, [
    'GLOBAL AMBASSADOR ICSC Selected to represent the International Computer Science Competition 2026',
    'EXECUTIVE MEMBER RUET Analytical Programming Lab Runs competitive-programming sessions and mentors junior members 2023–present',
    'EXECUTIVE MEMBER RUET IoT Club and Debating Club Embedded-systems workshops and inter-university debating 2023–present',
  ]);
  for (const href of [
    '/research/bangla-sentence-type-classification/', '/research/leakage-safe-adhd-eeg-framework/',
    'https://huggingface.co/spaces/TextLabRUET/Multilingual-Sentence-Classifier',
    'https://ritu-three.vercel.app', 'https://resume-evaluator-v2.vercel.app',
  ]) assert.ok(main.includes('href="' + href + '"'), href);
  const projects = await readFile(path.join(out, 'projects/index.html'), 'utf8');
  for (const slug of ['researchpilot', 'web-rag', 'noortime', 'ritu']) {
    assert.ok(main.includes('href="/projects/#' + slug + '"'));
    assert.ok(projects.includes('id="' + slug + '"'));
  }
});

test('About links its published papers in order between capabilities and achievements', async () => {
  const html = await readFile(path.join(out, 'about/index.html'), 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...main.matchAll(/<h2 id="([^"]+)"/g)].map(m => m[1]),
    ['capabilities', 'publications', 'achievements', 'leadership']);
  const section = main.match(/<section aria-labelledby="publications">([\s\S]*?)<\/section>/)[1];
  assert.match(section, /<h2 id="publications">Publications<\/h2>/);
  const rows = [...section.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  const expected = [
    ['bangla-sentence-type-classification', 'lead author', 'IEEE QPAIN 2026'],
    ['vocabulary-difficulty-prediction', 'co-author', 'BEA 2026 Shared Task, ACL'],
  ];
  assert.equal(rows.length, expected.length);
  for (const [index, [slug, role, venue]] of expected.entries()) {
    const href = `/research/${slug}/`;
    const detail = await readFile(exportedTarget(href), 'utf8');
    const title = detail.match(/<h1>([^<]+)<\/h1>/)[1];
    const row = rows[index];
    assert.ok(row.includes(`href="${href}">${title}</a>`));
    assert.ok(row.includes(`>${role}</span>`));
    assert.ok(row.includes(`<p>${venue}</p>`));
    assert.match(row, /<time dateTime="2026">2026<\/time>/i);
  }
});

test('exports the shared achievements and leadership in the HTML CV after publications', async () => {
  const html = await readFile(path.join(out, 'cv/index.html'), 'utf8');
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const headings = [...main.matchAll(/<h2\b[^>]*>([^<]+)<\/h2>/g)].map(match => match[1]);
  const publications = headings.indexOf('Publications');
  assert.ok(publications >= 0);
  assert.deepEqual(headings.slice(publications + 1, publications + 3), ['Achievements', 'Leadership']);

  function rowText(heading) {
    const section = main.split(`<h2>${heading}</h2>`)[1].split('</section>')[0];
    return [...section.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(
      ([, row]) => row.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    );
  }
  assert.deepEqual(rowText('Achievements'),
    aboutContent.achievements.map(({ result, name, year }) => `${result} ${name} ${year}`));
  assert.equal(aboutContent.leadership.length, 3);
  assert.deepEqual(rowText('Leadership'),
    aboutContent.leadership.map(({ role, organisation, description, year }) => `${role} ${organisation} ${description} ${year}`));
});

test('uses validated mailto destinations throughout the static export', async () => {
  for (const relative of [...requiredPages, '404.html', 'research/bangla-sentence-type-classification/index.html', 'research/vocabulary-difficulty-prediction/index.html', 'research/leakage-safe-adhd-eeg-framework/index.html']) {
    const html = await readFile(path.join(out, relative), 'utf8');
    const anchors = [...html.matchAll(/<a\b[^>]*href="mailto:[^"]+"[^>]*>/g)].map((match) => match[0]);
    assert.ok(anchors.length >= 2, `${relative} must expose the shared email links`);
    for (const anchor of anchors) {
      assert.match(anchor, /href="mailto:kamruzzamanalve@gmail.com"/);
      assert.doesNotMatch(anchor, /target="_blank"/);
    }
    assert.doesNotMatch(html, /https:\/\/mail.google.com\/mail\//);
  }
});

test('publishes the verified portfolio content and supplied CV', async () => {
  const projects = await readFile(path.join(out, 'projects/index.html'), 'utf8');
  const cv = await readFile(path.join(out, 'cv/index.html'), 'utf8');
  const paper = await readFile(path.join(out, 'research/bangla-sentence-type-classification/index.html'), 'utf8');
  const bea = await readFile(path.join(out, 'research/vocabulary-difficulty-prediction/index.html'), 'utf8');
  const thesis = await readFile(path.join(out, 'research/leakage-safe-adhd-eeg-framework/index.html'), 'utf8');
  const cards = [...projects.matchAll(/<article[^>]+data-project-card[^>]*>([\s\S]*?)<\/article>/g)].map(m => m[1]);
  assert.deepEqual(cards.map(card => card.match(/<h2>([^<]+)<\/h2>/)[1]), [
    ...selectedProjectTitles, 'Web-RAG', 'Bangla Sentence Classifier', 'Grocery Shopping Tracker', 'NoorTime',
  ]);
  assert.match(cards[0], /status-wip/);
  assert.match(cards[1], /status-live/);
  assert.match(cards[1], /href="https:\/\/ritu-three\.vercel\.app"/);
  assert.match(cards[1], /Team Code_Geass built Ritu for the NASA Space Apps Challenge 2026/);
  assert.match(projects, /My contribution/);
  assert.match(projects, /Key decision/);
  assert.match(projects, /Limitation/);
  const screenshots = [...projects.matchAll(/<img[^>]+src="(\/images\/projects\/[^\"]+)"/g)];
  assert.deepEqual(screenshots.map(m => m[1]), [
    '/images/projects/first-live-run.png',
    '/images/projects/ritu-live-demo.jpg',
    '/images/projects/resume-evaluator.jpg',
    '/images/projects/bangla-sentence-classifier.jpg',
  ]);
  for (const [, src] of screenshots) {
    await assert.doesNotReject(access(exportedTarget(src)), `missing screenshot ${src}`);
  }
  assert.match(cv, /href="\/cv.pdf" download/);
  assert.match(cv, /3.71\/4.00/);
  assert.match(cv, /Code Studio/);
  assert.doesNotMatch(cv, /final-semester/);
  assert.match(cv, /href="mailto:kamruzzamanalve@gmail.com"/);
  assert.doesNotMatch(cv, /https:\/\/mail.google.com\/mail\//);
  assert.deepEqual(
    await readFile(path.join(out, 'cv.pdf')),
    await readFile(path.join(root, 'public/cv.pdf')),
  );
  assert.deepEqual(
    [...paper.matchAll(/<meta name="citation_author" content="([^"]+)"/g)].map((m) => m[1]),
    ['Kamruzzaman Khan Alve', 'Nahid Montasir Rifat', 'Mir Ashikur Rahman', 'Mohiuddin Ahmed'],
  );
  assert.deepEqual(
    [...bea.matchAll(/<meta name="citation_author" content="([^"]+)"/g)].map((m) => m[1]),
    ['Abid Al Hossain', 'Kamruzzaman Khan Alve'],
  );
  assert.match(thesis, /undergraduate thesis/);
  assert.match(thesis, /citation_dissertation_institution/);
  assert.doesNotMatch(thesis, /citation_conference_title/);
});

test('exports filter controls, exact model results, and thesis-specific details', async () => {
  const projects = await readFile(path.join(out, 'projects/index.html'), 'utf8');
  const paper = await readFile(path.join(out, 'research/bangla-sentence-type-classification/index.html'), 'utf8');
  const thesis = await readFile(path.join(out, 'research/leakage-safe-adhd-eeg-framework/index.html'), 'utf8');
  assert.match(projects, /aria-label="Filter projects"/);
  assert.match(projects, /aria-pressed="true"/);
  const filters = [...projects.matchAll(/<button\b[^>]+aria-pressed="(?:true|false)"[^>]*>(.*?)<\/button>/g)]
    .map(m => m[1].replaceAll('<!-- -->', '').replaceAll('&amp;', '&'));
  assert.deepEqual(filters, ['All · 7', 'Live · 3', 'AI & NLP · 4', 'Web · 3', 'Mobile · 2']);
  // The notes toggle sits in the card's button row (design 03), so it is a button, not <details>.
  assert.match(projects, /<button[^>]+class="notes-toggle"[^>]+aria-expanded="true"/);
  assert.match(projects, /<dl[^>]+class="engineering-notes"/);
  assert.match(paper, /Copy BibTeX/);
  assert.match(paper, /role="status"/);
  assert.match(paper, /97.57%/);
  assert.match(paper, /5,100-sentence test split/);
  // Design 05: "← All research" on the left, the next record on the right.
  assert.match(paper, /Next record/);
  assert.match(paper, /href="\/research\/vocabulary-difficulty-prediction\/"/);
  assert.match(thesis, /Overview/);
  assert.match(thesis, /Md. Azmain Yakin Srizon/);
  assert.doesNotMatch(thesis, /class="detail-metric-panel"/);
  assert.doesNotMatch(thesis, /Read the paper/);
});

test('exports base routes and resolves every rendered internal link', async () => {
  for (const relative of requiredPages) {
    await assert.doesNotReject(access(path.join(out, relative)));
  }
  await assert.rejects(access(path.join(out, 'research/__empty__/index.html')));
  await assert.rejects(access(path.join(out, 'notes/__empty__/index.html')));

  const htmlFiles = await collectFiles(out, (name) => name.endsWith('.html'));
  for (const file of htmlFiles) {
    const html = await readFile(file, 'utf8');
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      await assert.doesNotReject(
        access(exportedTarget(href)),
        `${file} links to missing ${href}`,
      );
    }
  }
});

test('contains only sanitized static output', async () => {
  const allFiles = await collectFiles(out, () => true);
  assert.equal(
    allFiles.some((file) => file.split(path.sep).some((part) => part.endsWith('.func'))),
    false,
  );

  for (const file of allFiles.filter((name) =>
    name.endsWith('_clientMiddlewareManifest.js'),
  )) {
    const source = await readFile(file, 'utf8');
    assert.match(source, /__MIDDLEWARE_MATCHERS\s*=\s*\[\]/);
  }

  for (const file of allFiles.filter((name) => name.endsWith('.html'))) {
    const html = await readFile(file, 'utf8');
    assert.equal(html.includes(unresolved), false, `${file} leaked an unresolved marker`);
    assert.equal(html.includes('todo.invalid'), false, `${file} leaked an invalid origin`);
    assert.equal(html.includes('http://localhost'), false, `${file} leaked a fallback origin`);

    for (const match of html.matchAll(
      /<script type="application\/ld\+json">([^<]+)<\/script>/g,
    )) {
      const value = JSON.parse(match[1]);
      assert.equal(JSON.stringify(value).includes(unresolved), false);
    }
  }
});

test('exports complete fixture paper and note details', { timeout: 60_000 }, async () => {
  try {
    runBuild({
      PORTFOLIO_CONTENT_DIR: path.join(root, 'tests/fixtures/content'),
      NEXT_PUBLIC_SITE_URL: 'https://portfolio.rfc-editor.org',
      VERCEL_ENV: 'production',
    });
    const rootHtml = await readFile(path.join(out, 'index.html'), 'utf8');
    const paperHtml = await readFile(
      path.join(out, 'research/fixture-study/index.html'),
      'utf8',
    );
    const noteHtml = await readFile(path.join(out, 'notes/fixture-note/index.html'), 'utf8');
    const projectHtml = await readFile(path.join(out, 'projects/index.html'), 'utf8');
    const researchHtml = await readFile(path.join(out, 'research/index.html'), 'utf8');
    const notesHtml = await readFile(path.join(out, 'notes/index.html'), 'utf8');
    const cvHtml = await readFile(path.join(out, 'cv/index.html'), 'utf8');
    const fixtureRobots = await readFile(path.join(out, 'robots.txt'), 'utf8');
    const fixtureSitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.match(rootHtml, /<link rel="canonical" href="https:\/\/portfolio\.rfc-editor\.org\/"/);
    assert.match(
      rootHtml,
      /<meta property="og:image" content="https:\/\/portfolio\.rfc-editor\.org\/opengraph-image\.png"/,
    );
    assert.match(
      paperHtml,
      /<link rel="canonical" href="https:\/\/portfolio\.rfc-editor\.org\/research\/fixture-study\/"/,
    );
    assert.match(
      paperHtml,
      /<meta property="og:image" content="https:\/\/portfolio\.rfc-editor\.org\/opengraph-image\.png"/,
    );
    assert.match(rootHtml, /<meta name="robots" content="index, follow"/);
    assert.match(fixtureRobots, /Allow: \/(?:\r?\n|$)/);
    assert.match(fixtureSitemap, /<url>/);
    assert.match(fixtureSitemap, /<loc>https:\/\/portfolio\.rfc-editor\.org\/about\/<\/loc>/);
    const aboutHtml = await readFile(path.join(out, 'about/index.html'), 'utf8');
    assert.doesNotMatch(aboutHtml, /<section aria-labelledby="publications">/, 'the fixture has no published papers');
    assert.doesNotMatch(aboutHtml, /href="(?:\/projects\/#|\/research\/(?:bangla-sentence|leakage-safe|vocabulary-difficulty)|https:\/\/huggingface\.co\/spaces\/TextLabRUET\/)/);
    assert.match(paperHtml, /Fixture Study/);
    assert.match(paperHtml, /This paper body verifies optional MDX rendering\./);
    assert.match(noteHtml, /This note verifies static MDX rendering\./);
    assert.match(projectHtml, /Fixture Project/);
    assert.match(rootHtml, /Fixture Project/);
    assert.doesNotMatch(rootHtml, /ResearchPilot|Try the classifier|>Ritu</);
    assert.match(researchHtml, /href="\/research\/fixture-study\/"/);
    assert.match(notesHtml, /href="\/notes\/fixture-note\/"/);
    assert.match(rootHtml, /data-design="constellation"/);
    assert.match(rootHtml, /data-station-hero/);
    assert.match(rootHtml, /data-research-index/);
    assert.match(researchHtml, /data-research-index/);
    assert.match(researchHtml, /data-research-entry/);
    assert.match(paperHtml, /data-research-detail/);
    assert.match(projectHtml, /data-project-index/);
    assert.match(notesHtml, /data-note-index/);
    assert.match(cvHtml, /data-cv-grid/);
    assert.deepEqual(
      [...paperHtml.matchAll(/<meta name="citation_author" content="([^"]+)"/g)].map(
        (match) => match[1],
      ),
      ['Kamruzzaman Khan Alve', 'Fixture Collaborator'],
    );
  } finally {
    runBuild();
  }
});

test('blocks preview deployments even with a valid production origin', { timeout: 60_000 }, async () => {
  try {
    runBuild({
      NEXT_PUBLIC_SITE_URL: 'https://portfolio.rfc-editor.org',
      VERCEL_ENV: 'preview',
    });
    const html = await readFile(path.join(out, 'index.html'), 'utf8');
    const robots = await readFile(path.join(out, 'robots.txt'), 'utf8');
    const sitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
    assert.match(robots, /Disallow: \/(?:\r?\n|$)/);
    assert.doesNotMatch(sitemap, /<url>/);
  } finally {
    runBuild();
  }
});
