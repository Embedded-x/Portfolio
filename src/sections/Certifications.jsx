import { CheckCircle2 } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';

/**
 * Compact Certifications and Activities section with issuer tags and check icons.
 */
export function Certifications({ data }) {
  return (
    <section id={data.id} className="section-fade-divider relative py-8 md:py-12">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading label={data.label} title={data.heading} />

        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal delay={0} className="lg:col-span-7">
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-muted-light dark:text-muted-dark">
              {data.certificationsTitle}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {data.certifications.map((cert) => (
                <div
                  key={cert.title}
                  className="hover-tile flex items-start gap-3 rounded-xl border border-line-light bg-surface-light p-4 dark:border-line-dark dark:bg-surface-dark"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-light dark:text-accent-darkText"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-sm font-bold leading-snug text-ink-light dark:text-ink-dark">
                      {cert.title}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-light dark:text-muted-dark">
                      {cert.issuer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-muted-light dark:text-muted-dark">
              {data.activitiesTitle}
            </h3>
            <div className="hover-tile rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark">
              <ul className="divide-y divide-line-light dark:divide-line-dark">
                {data.activities.map((activity) => (
                  <li
                    key={activity}
                    className="flex items-center gap-3 py-3 text-sm font-medium text-ink-light first:pt-0 last:pb-0 dark:text-ink-dark"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-light dark:bg-accent-darkText"
                    />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
