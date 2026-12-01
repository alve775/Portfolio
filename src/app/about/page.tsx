import { existsSync } from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';

import { RedesignHeader } from '@/components/RedesignHeader';
import { getPapers, getProjects } from '@/lib/content';
import { ROLE_LABEL } from '@/lib/paper';
import { containsUnresolved, isPublishablePaper, isPublishableProject } from '@/lib/publishability';
import { routeMetadata } from '@/lib/seo';
import { aboutContent as about, copy, emailHref, homeCopy, site } from '@/lib/site';
import styles from './about.module.css';

function complete<T>(rows: readonly T[]) {
  return rows.filter((row) => !containsUnresolved(row));
}

const intro = complete(about.intro);

export const metadata = routeMetadata({
  title: about.title,
  description: intro[0] ?? site.positioning,
  pathname: '/about/',
});

type Proof = (typeof about.capabilities)[number]['proof'][number];

type RecordRow = { label: string; title: string; description: string; year: number | string; href?: string };

function RecordSection({ id, heading, rows }: { id: string; heading: string; rows: RecordRow[] }) {
  return (
    <section aria-labelledby={id}>
      <div className="redesign-section-heading">
        <h2 id={id}>{heading}</h2>
      </div>
      <ol className={styles.records}>
        {rows.map(({ label, title, description, year, href }) => (
          <li key={href ?? title} className={href ? styles.linkedRow : undefined}>
            <span className={styles.recordLabel}>{label}</span>
            <div className={styles.recordBody}>
              <h3>{href ? <a href={href}>{title}</a> : title}</h3>
              <p>{description}</p>
            </div>
            <span className={styles.year}>
              {typeof year === 'number' ? <time dateTime={String(year)}>{year}</time> : year}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function AboutPage() {
  const papers = getPapers().filter(isPublishablePaper);
  const publications = papers.filter(({ frontmatter }) => frontmatter.status === 'published');
  const projects = getProjects().filter(isPublishableProject);
  const hasPhoto = existsSync(path.join(process.cwd(), 'public', 'images', 'about.jpg'));

  function proofHref({ kind, slug }: Proof) {
    if (kind === 'paper') {
      return papers.some((p) => p.slug === slug) ? `/research/${slug}/` : undefined;
    }
    const project = projects.find((p) => p.slug === slug);
    if (!project) return;
    if (kind === 'live') {
      return project.frontmatter.status === 'live' ? project.frontmatter.liveUrl : undefined;
    }
    return `/projects/#${project.slug}`;
  }

  return (
    <div className={`inner-page ${styles.page}`}>
      <div className={styles.hero}>
        <RedesignHeader
          label={about.label}
          title={about.title}
          decoration={
            hasPhoto ? (
              <figure className={styles.photo}>
                {/* width/height must keep public/images/about.jpg's 3:4 aspect ratio. */}
                <Image
                  src="/images/about.jpg"
                  alt={site.name}
                  width={675}
                  height={900}
                  loading="eager"
                  fetchPriority="high"
                />
              </figure>
            ) : undefined
          }
        >
          <p className="label venue">{about.qualification}</p>
          {intro.map((paragraph) => (
            <p key={paragraph} className={styles.intro}>{paragraph}</p>
          ))}
          <div className="header-links">
            <Link className="button button-primary" href="/cv/">{homeCopy.viewCv}</Link>
            {emailHref && (
              <a className="button button-secondary" href={emailHref}>
                {site.chrome.emailLabel} <span aria-hidden="true">↗</span>
              </a>
            )}
            {about.profileLinks.map(({ label, href }) => (
              <a className="button button-secondary" href={href} key={href} rel="me">
                {label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </RedesignHeader>
        <section className={styles.facts} aria-label={about.glance}>
          <dl>
            {complete(about.facts).map(({ label, value }) => (
              <div key={label}>
                <dt className="label">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="capabilities">
        <div className="redesign-section-heading">
          <h2 id="capabilities">{about.capabilitiesHeading}</h2>
        </div>
        <div className={styles.capabilities}>
          {complete(about.capabilities).map((card) => {
            const links = card.proof.flatMap((proof) => {
              const href = proofHref(proof);
              return href ? [{ label: proof.label, href }] : [];
            });
            return (
              <article className={`project-card ${styles.capability}`} key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <ul className={styles.tools} aria-label={about.toolsLabel}>
                  {card.tools.map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
                {links.length > 0 && (
                  <p className={styles.proof}>
                    <span className="label">{about.proofLabel}</span>
                    {links.map(({ label, href }, i) => (
                      <Fragment key={label}>
                        {i > 0 && <span aria-hidden="true"> · </span>}
                        <a href={href}>{label}</a>
                      </Fragment>
                    ))}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {publications.length > 0 && (
        <RecordSection
          id="publications"
          heading={copy.publications}
          rows={publications.map(({ slug, frontmatter }) => ({
            label: ROLE_LABEL[frontmatter.role],
            title: frontmatter.title,
            description: frontmatter.venue,
            year: frontmatter.year,
            href: `/research/${slug}/`,
          }))}
        />
      )}
      <RecordSection
        id="achievements"
        heading={copy.achievements}
        rows={about.achievements.map(({ result, name, description, year }) => (
          { label: result, title: name, description, year }
        ))}
      />
      <RecordSection
        id="leadership"
        heading={copy.leadership}
        rows={about.leadership.map(({ role, organisation, description, year }) => (
          { label: role, title: organisation, description, year }
        ))}
      />
    </div>
  );
}
