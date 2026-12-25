import { Link } from 'react-router';

import { AuthLayout } from '@/components/AuthLayout';
import { SeoHead } from '@/components/SeoHead';
import { TopBar } from '@/components/dashboard/TopBar';
import { SectionHead } from '@/components/landing/SectionHead';
import { ReportBugButton } from '@/components/report/ReportBugButton';
import { Accordion } from '@/components/ui/Accordion';
import { guide } from '@/lib/guideAnchors';
import {
  QUICK_FIXES,
  SUPPORT_DESCRIPTION,
  SUPPORT_EMAIL,
  SUPPORT_GROUPS,
} from '@/lib/supportContent';
import { useAuthStore } from '@/store/authStore';
import shared from '@/components/landing/landing.module.css';
import styles from './SupportPage.module.css';

// Structured data: the same questions and answers the accordion shows
const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: SUPPORT_GROUPS.flatMap((g) => g.questions).map((q) => ({
    '@type': 'Question',
    name: q.question,
    acceptedAnswer: { '@type': 'Answer', text: q.answer },
  })),
};

/** Help: the jobs a learner can do alone, the questions, then how to reach us (owner 2026-12-25) */
export function SupportPage() {
  const signedIn = useAuthStore((s) => s.user !== null);

  return (
    <>
      <SeoHead
        title="Support"
        description={SUPPORT_DESCRIPTION}
        path="/support"
        jsonLd={FAQ_JSON_LD}
      />
      <TopBar marketing />
      <AuthLayout marketingFooter>
        <div className={styles.page}>
          <header className={styles.hero}>
            <h1 className={styles.h1}>Support</h1>
            <p className={styles.sub}>
              Find a quick answer below, or{' '}
              <a className={styles.link} href="#contact">
                e-mail us
              </a>
              .
            </p>
          </header>

          <nav className={styles.quick} aria-label="Quick fixes">
            {QUICK_FIXES.map((f) => (
              <Link key={f.title} to={f.to} className={styles.card}>
                <span className={styles.cardTitle}>{f.title}</span>
                <span className={styles.cardText}>{f.text}</span>
              </Link>
            ))}
          </nav>

          {SUPPORT_GROUPS.map((group) => (
            <section
              key={group.id}
              className={styles.group}
              aria-labelledby={`support-${group.id}`}
            >
              <h2 id={`support-${group.id}`} className={styles.h2}>
                {group.title}
              </h2>
              <Accordion
                items={group.questions.map((q) => ({
                  id: q.id,
                  question: q.question,
                  content: <p className={styles.answer}>{q.answer}</p>,
                }))}
              />
            </section>
          ))}

          <p className={styles.more}>
            About the app itself:{' '}
            <Link className={styles.link} to="/how-it-works">
              How it works
            </Link>{' '}
            and the{' '}
            <Link className={styles.link} to="/blog">
              Blog
            </Link>
            .
          </p>

          <section id="contact" className={shared.section} aria-labelledby="support-contact">
            <SectionHead id="support-contact" eyebrow="Still stuck?" title="E-mail us" />
            <div className={styles.contact}>
              <a
                className={styles.mail}
                href={`mailto:${SUPPORT_EMAIL}`}
                {...guide('support.email')}
              >
                {SUPPORT_EMAIL}
              </a>
              <p className={styles.answer}>
                We reply as soon as we can. Tell us what you did, what you expected and what
                happened, and which device and browser you use. A screenshot helps.
              </p>
              <p className={styles.safety}>
                We will never ask for your password or for money. Do not send either.
              </p>
              {signedIn && (
                <div className={styles.bug}>
                  <ReportBugButton variant="bar" anchor="support.report-bug" />
                  <span>Found a bug? Report it with the bug button, screenshots included.</span>
                </div>
              )}
              <p className={styles.more}>
                <Link className={styles.link} to="/security">
                  Security
                </Link>
                {' · '}
                <Link className={styles.link} to="/privacy">
                  Privacy Policy
                </Link>
                {' · '}
                <Link className={styles.link} to="/terms">
                  Terms of Service
                </Link>
              </p>
            </div>
          </section>
        </div>
      </AuthLayout>
    </>
  );
}
