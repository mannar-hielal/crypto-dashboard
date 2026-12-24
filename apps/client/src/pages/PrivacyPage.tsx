import { Link } from 'react-router';

import { LegalLayout } from '@/components/LegalLayout';
import { SeoHead } from '@/components/SeoHead';

const CONTACT_EMAIL = 'info@cryptopapertrade.com';

export function PrivacyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description="Privacy policy for cryptopapertrade.com. Learn how we collect, use, and protect your data (nDSG and GDPR compliant)."
        path="/privacy"
      />
      <LegalLayout title="Privacy Policy" lastUpdated="December 24, 2026" version="2.0">
        <section>
          <h2>1. Data Controller</h2>
          <p>
            The data controller responsible for your personal data is:
            <br />
            <strong>Mannar Hielal</strong>
            <br />
            Switzerland
            <br />
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>

        <section>
          <h2>2. Applicable Law</h2>
          <p>
            We process your personal data in accordance with the{' '}
            <strong>Swiss Federal Act on Data Protection (nDSG)</strong>, which came into force on
            September 1, 2023. Where you are located in the European Union or the European Economic
            Area, the <strong>EU General Data Protection Regulation (GDPR)</strong> also applies.
          </p>
        </section>

        <section>
          <h2>3. What We Collect</h2>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Why we collect it</th>
                <th>How it's stored</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Email address</td>
                <td>Account identification, password reset emails</td>
                <td>Plain text in database</td>
              </tr>
              <tr>
                <td>Username</td>
                <td>Display name within the platform</td>
                <td>Plain text in database</td>
              </tr>
              <tr>
                <td>Password</td>
                <td>Account authentication</td>
                <td>argon2id hash — never stored in plain text</td>
              </tr>
              <tr>
                <td>Legal Audit Log</td>
                <td>Proof of agreement to Terms of Use (for legal compliance)</td>
                <td>IP address and Timestamp stored in database upon registration</td>
              </tr>
              <tr>
                <td>Refresh tokens</td>
                <td>Maintaining login sessions</td>
                <td>SHA-256 hash in database, 7-day TTL, then auto-deleted</td>
              </tr>
              <tr>
                <td>Learning events</td>
                <td>
                  Seeing where people get stuck in the guided tours and lessons, and how clear a
                  lesson was, so we can make them clearer
                </td>
                <td>
                  The tour or lesson and step you reached and when, and a lesson&apos;s 1–5 rating
                  if you give one — no text you typed. At most 500 per account, deleted after 180
                  days or with your account.
                </td>
              </tr>
              <tr>
                <td>Lesson feedback (only if you send it)</td>
                <td>Reading what you say about a lesson, so we can improve it</td>
                <td>
                  The lesson and its number, the tags you pick, the text you type, the stars you
                  gave and the date, stored with your account. The site owner reads it together with
                  your username and e-mail address. Deleted after 180 days or with your account, and
                  included in Export My Data.
                </td>
              </tr>
              <tr>
                <td>Learning progress</td>
                <td>
                  Remembering which guided tours and lessons you have finished, how far you got in a
                  lesson you began, and whether you dismissed the welcome offer
                </td>
                <td>
                  A few records tied to your account (a tour or lesson name, a status and, for a
                  lesson you began, the furthest screen), stored in our database and deleted with
                  your account.
                </td>
              </tr>
              <tr>
                <td>Profile settings</td>
                <td>
                  Your picture, your daily goal, whether you appear on the leaderboard and, if you
                  turn it on, the daily reminder e-mail
                </td>
                <td>
                  On your account: the number of the picture you chose (you cannot upload a photo),
                  the goal in minutes, the leaderboard switch and, while the reminder is on, the
                  hour you chose, your device&apos;s time zone (for example Europe/Zurich) and the
                  date of the last reminder. Deleted with your account.
                </td>
              </tr>
              <tr>
                <td>Learning time</td>
                <td>
                  Showing your minutes and daily goal, keeping your streak, and paying XP only for
                  lessons that took real time
                </td>
                <td>
                  For each day: the number of seconds a lesson or checkpoint was open and in use,
                  and the time of the last report. No screen content or typing. Deleted with your
                  account.
                </td>
              </tr>
              <tr>
                <td>XP and leagues</td>
                <td>Rewarding learning and running the weekly leaderboard</td>
                <td>
                  Each XP award (what it was for, how much and when) and, for each week, your
                  league, group and XP. Deleted with your account. XP is never based on trading or
                  profit.
                </td>
              </tr>
              <tr>
                <td>Activity days</td>
                <td>
                  Counting, in aggregate, how often people come back, so we can improve the service
                </td>
                <td>
                  One record per day on which you signed in or resumed your session: your account
                  and the date only — no time, IP address or device. Deleted after 180 days, or with
                  your account.
                </td>
              </tr>
              <tr>
                <td>Paper trade history</td>
                <td>
                  Displaying your simulated portfolio, positions, and order/trade history — and
                  keeping it in sync across your devices
                </td>
                <td>
                  Synced to and stored in our PostgreSQL database, hosted on Fly.io. It is retained
                  for as long as your account is active, per the retention terms in Section 7, and
                  protected by the same security controls described in our{' '}
                  <Link to="/security">Security Policy</Link>. A local copy is also cached in your
                  browser's localStorage (see Section 8) to speed up UI rendering, but the
                  server-side database record is authoritative.
                </td>
              </tr>
              <tr>
                <td>Server access logs</td>
                <td>Security monitoring, abuse prevention</td>
                <td>
                  IP address + request metadata — retained for 30 days (Fly.io) or 7 days
                  (Cloudflare). See Section 7 for details.
                </td>
              </tr>
              <tr>
                <td>Order-fill e-mail preference</td>
                <td>
                  Sending you one e-mail when a pending order of yours fills while you are away —
                  only if you turn it on
                </td>
                <td>
                  A yes / no on your account and the time you said yes (your proof of consent),
                  deleted with your account. Off by default; every such e-mail has a link that turns
                  it off.
                </td>
              </tr>
              <tr>
                <td>Bug reports (only if you send one)</td>
                <td>
                  Reading and fixing the problem you describe, and writing back to you if we need
                  more detail
                </td>
                <td>
                  Your account's e-mail address (it is not typed, and you cannot change it in the
                  form), your description, the screenshots you choose to attach, your account's user
                  ID, and where you were in the app (the page, the chart's symbol and interval, the
                  lesson or checkpoint, your device and screen size). It reaches us by e-mail and is
                  not kept in our database. A screenshot can show whatever was on your screen, so
                  attach only what you are happy to share.
                </td>
              </tr>
              <tr>
                <td>Newsletter subscription data</td>
                <td>Double opt-in verification, sending newsletters</td>
                <td>
                  Email in plain text; verification token as SHA-256 hash; IP address and timestamp
                  collected at time of subscription (consent proof, GDPR Art. 7)
                </td>
              </tr>
            </tbody>
          </table>

          <h3>What other learners see</h3>
          <p>
            Every account with a verified e-mail address is on the weekly leaderboard unless you
            turn it off. The other learners in your group (up to 30) see your{' '}
            <strong>initials</strong> (the first two characters of your username), your picture,
            your XP for the week and your place. They never see your username or e-mail address. You
            can leave at any time with the switch in your profile.
          </p>
        </section>

        <section>
          <h2>4. What We Do NOT Collect</h2>
          <ul>
            <li>
              Real financial data or payment information of any kind through the Service. A
              voluntary tip is paid on PayPal's site (see Section 9)
            </li>
            <li>Social media profiles or third-party login data</li>
            <li>Device fingerprints or persistent tracking identifiers</li>
            <li>Advertising or marketing cookies</li>
            <li>
              Location data beyond what your IP address may suggest, or a time zone while the daily
              reminder is on
            </li>
          </ul>
        </section>

        <section>
          <h2>5. Legal Basis for Processing</h2>
          <p>Under GDPR Article 6 and nDSG, we rely on the following legal bases:</p>
          <ul>
            <li>
              <strong>Contract performance (Art. 6(1)(b) GDPR)</strong>: authentication, session
              management, paper trade history, password reset.
            </li>
            <li>
              <strong>Legal obligation (Art. 6(1)(c) GDPR)</strong>: maintaining proof of your
              acceptance of our legal terms (capturing IP and timestamp).
            </li>
            <li>
              <strong>Legitimate interest (Art. 6(1)(f) GDPR)</strong>: security logging, abuse
              prevention, platform stability, and counting in aggregate how often people return and
              where they stop in the guided tours (activity days and learning events). You may
              object to this (Section 11).
            </li>
            <li>
              <strong>Legitimate interest (Art. 6(1)(f) GDPR)</strong>: reading the lesson feedback
              you choose to send, so we can improve the lessons. You may object to this (Section
              11).
            </li>
            <li>
              <strong>Legitimate interest (Art. 6(1)(f) GDPR)</strong>: learning time, XP, streaks,
              badges and the weekly leaderboard, to help you keep learning. You may leave the
              leaderboard in your profile and object to this (Section 11).
            </li>
            <li>
              <strong>Consent (Art. 6(1)(a) GDPR)</strong>: the optional daily reminder e-mail. It
              is off until you turn it on in your profile, and you can turn it off there at any
              time.
            </li>
            <li>
              <strong>Legitimate interest (Art. 6(1)(f) GDPR)</strong>: reading and answering a bug
              report you choose to send, so we can fix the problem. You may object to this (Section
              11).
            </li>
            <li>
              <strong>
                Legitimate interest (Art. 6(1)(f) GDPR) and legal obligation (Art. 6(1)(c) GDPR)
              </strong>
              : receiving a voluntary tip you choose to send, and keeping the accounting and tax
              records of it.
            </li>
            <li>
              <strong>Consent (Art. 6(1)(a) GDPR)</strong>: newsletter subscription — you explicitly
              opt in, and we record your IP and timestamp at the point of consent. You may withdraw
              at any time via the unsubscribe link in every email.
            </li>
            <li>
              <strong>Consent (Art. 6(1)(a) GDPR)</strong>: the optional "order filled" e-mail — it
              is off until you turn it on in Settings or accept the offer in the app, and we record
              when you did. You may withdraw at any time in Settings or from the link in each such
              e-mail.
            </li>
          </ul>
        </section>

        <section>
          <h2>6. How We Use Your Data</h2>
          <ul>
            <li>To authenticate you and maintain your session securely.</li>
            <li>To display your paper trading history and virtual portfolio.</li>
            <li>
              To send transactional emails: password reset and newsletter confirmation/verification
              (no marketing emails) and, only if you opt in, one e-mail when a pending order of
              yours fills while you are away, or a daily learning reminder (at most one a day).
            </li>
            <li>To detect and prevent abuse, fraud, or unauthorised access.</li>
            <li>
              To show you your own habit badges and learning streak, counted from your own orders,
              journal notes, learning progress, learning time and daily reviews. So that your days
              are your own, your device&apos;s time zone (for example Europe/Zurich) is sent with
              those requests; it is used for the count, never logged, and stored only while the
              daily reminder is on.
            </li>
            <li>
              To count, in aggregate, how many people come back to the service, so we can see
              whether changes help (we read totals, not individual people's days).
            </li>
          </ul>
          <p>
            <strong>
              We do not sell, rent, share, or use your data for advertising or marketing.
            </strong>
          </p>
        </section>

        <section>
          <h2>7. Data Retention</h2>
          <ul>
            <li>
              <strong>Account data</strong>: retained for as long as your account is active. Upon
              receiving a deletion request via the in-app flow, your account enters a 30-day
              cancellation window during which you retain full access and can cancel at any time.
              After 30 days with no cancellation, your account and all associated personal data are
              permanently and irreversibly deleted. Some encrypted or technical backup data and
              security logs may persist for up to <strong>60 days</strong> before being purged or
              overwritten. Aggregated or anonymised statistical data that cannot identify you
              individually may be retained beyond this period.
            </li>
            <li>
              <strong>Refresh tokens</strong>: automatically expire and are deleted after 7 days.
            </li>
            <li>
              <strong>Activity days and learning events</strong>: deleted automatically after{' '}
              <strong>180 days</strong>, and with your account.
            </li>
            <li>
              <strong>Lesson feedback</strong>: deleted automatically after{' '}
              <strong>180 days</strong>, and with your account.
            </li>
            <li>
              <strong>Password reset tokens</strong>: automatically invalidated after use or after 1
              hour, whichever comes first.
            </li>
            <li>
              <strong>Application server logs (Fly.io)</strong>: retained for{' '}
              <strong>30 days</strong> in Fly.io's built-in monitoring system, after which they are
              automatically purged. We do not operate a custom log archive.
            </li>
            <li>
              <strong>Edge / CDN logs (Cloudflare)</strong>: retained for <strong>7 days</strong> on
              Cloudflare's infrastructure per their standard log retention policy. We do not export
              or store these logs independently.
            </li>
            <li>
              <strong>Bug reports</strong>: a report reaches us as an e-mail and stays in our e-mail
              inbox for as long as we need it to look into the problem and answer you. We do not
              keep it in our own database; the e-mail provider in Section 9 handles it on its way to
              us. We delete a report when you ask us to (Section 11).
            </li>
            <li>
              <strong>Newsletter subscriber data</strong>: pending (unverified) subscribers are
              automatically purged after <strong>30 days</strong>. Verified subscribers' data is
              retained until you unsubscribe or request deletion. Verification token hashes are
              retained as long as the subscription is active to allow secure link verification.
            </li>
          </ul>
        </section>

        <section>
          <h2>8. Cookies &amp; Browser Storage</h2>
          <p>We use the following and nothing else:</p>
          <ul>
            <li>
              <strong>httpOnly session cookie</strong>: stores your refresh token. It is not
              accessible by JavaScript, is scoped to this domain only, and has a 7-day lifetime.
              This is required for you to stay logged in.
            </li>
            <li>
              <strong>In-memory access token</strong>: your short-lived access token (15 minutes) is
              stored in browser memory only — never in localStorage or sessionStorage.
            </li>
            <li>
              <strong>localStorage (device-local, never transmitted)</strong>: we store the
              following keys in your browser's localStorage solely to preserve your UI preferences
              and paper trading simulation state across sessions:
              <ul>
                <li>
                  <code>cd-paper-trading</code> — a local cache of your virtual positions, order
                  history, and simulated account balance, mirroring the authoritative copy synced to
                  our servers (see Section 3).
                </li>
                <li>
                  <code>cd-layout</code> — your saved dashboard panel layout.
                </li>
                <li>
                  <code>cd-paper-col-prefs</code> — your column visibility preferences in the
                  trading tables.
                </li>
                <li>
                  <code>cd-league-recap:…</code> — which week&apos;s leaderboard result you have
                  already seen.
                </li>
                <li>
                  <code>cd-cookie-notice-dismissed</code> — a simple flag to remember that you have
                  dismissed the cookie information banner.
                </li>
              </ul>
              The <code>cd-layout</code>, <code>cd-paper-col-prefs</code>, and{' '}
              <code>cd-cookie-notice-dismissed</code> keys exist entirely on your device and are
              never sent to our servers — clearing your browser data or using a different device
              will erase them. <code>cd-paper-trading</code> is a local cache only; its
              authoritative copy lives in our database as described in Section 3.
            </li>
          </ul>
          <p>
            We do not use advertising cookies, analytics cookies, or any third-party tracking
            scripts. We use <strong>Cloudflare Web Analytics (CFWA)</strong>, a cookieless analytics
            service that operates at the edge level — it does not set cookies, use browser storage,
            or collect personal data. It works by adding a <code>cf</code> query parameter to
            requests for page-view measurement and respects Do Not Track (DNT) headers.
          </p>
        </section>

        <section>
          <h2>9. Third-Party Data Processors</h2>
          <p>
            We use the following sub-processors who may have access to your data as part of
            providing the Service:
          </p>
          <table>
            <thead>
              <tr>
                <th>Processor</th>
                <th>Purpose</th>
                <th>Location</th>
                <th>Privacy Policy</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Fly.io</td>
                <td>Backend server hosting</td>
                <td>EU / US</td>
                <td>
                  <div className="flex flex-col gap-1">
                    <a
                      href="https://fly.io/legal/privacy-policy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Privacy Policy
                    </a>
                    <a
                      href="https://fly.io/legal/terms-of-service/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Terms of Service
                    </a>
                    <a
                      href="https://fly.io/legal/acceptable-use-policy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Acceptable Use Policy
                    </a>
                  </div>
                </td>
              </tr>
              <tr>
                <td>Cloudflare</td>
                <td>Frontend CDN, DDoS protection, Cloudflare Web Analytics (cookieless)</td>
                <td>Global</td>
                <td>
                  <div className="flex flex-col gap-1">
                    <a
                      href="https://www.cloudflare.com/policies/privacy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Privacy Policy
                    </a>
                    <a
                      href="https://www.cloudflare.com/policies/terms/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Terms of Service
                    </a>
                    <a
                      href="https://www.cloudflare.com/disclosure/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Disclosure
                    </a>
                    <a
                      href="https://www.cloudflare.com/trust-hub/abuse-approach/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Abuse Policy
                    </a>
                  </div>
                </td>
              </tr>
              <tr>
                <td>Resend</td>
                <td>
                  Transactional email (password reset, newsletter confirmation), the e-mails you opt
                  into (order filled, daily reminder) and the bug reports you send us
                </td>
                <td>US</td>
                <td>
                  <a
                    href="https://resend.com/legal/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    resend.com/legal/privacy-policy
                  </a>
                </td>
              </tr>
              <tr>
                <td>Bybit</td>
                <td>Real-time market data (mainnet — price feed only, no user data transmitted)</td>
                <td>Global</td>
                <td>
                  <div className="flex flex-col gap-1">
                    <a
                      href="https://www.bybit.com/en/legal/policies-and-rules/privacy-policy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Privacy Policy
                    </a>
                    <a
                      href="https://www.bybit.com/en/legal/terms-of-service/terms-of-service"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-brand"
                    >
                      Terms of Service
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>Voluntary tips.</strong> If you open the tip link, you leave this site for
            PayPal, which processes your data under its own{' '}
            <a
              href="https://www.paypal.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-brand"
            >
              privacy statement
            </a>
            . If you send a tip, PayPal shows us details of the payment, which can include your
            name, e-mail address, the amount and any note you add. We use them only to receive and
            account for the tip, and keep them as long as accounting and tax law require.
          </p>
        </section>

        <section>
          <h2>10. International Data Transfers</h2>
          <p>
            Your data may be processed in the United States and other countries by our hosting
            providers (Fly.io, Cloudflare, Resend). For EU residents, we rely on Standard
            Contractual Clauses (SCCs) or equivalent safeguards recognised under GDPR Chapter V to
            legitimise these transfers. Switzerland recognises the EU as a country with an adequate
            level of data protection for the purpose of international transfers under the nDSG.
          </p>
        </section>

        <section>
          <h2>11. Your Rights</h2>
          <p>
            Under GDPR (for EU/EEA residents) and nDSG (for Swiss residents), you have the following
            rights:
          </p>
          <ul>
            <li>
              <strong>Right of access</strong>: request a copy of the personal data we hold about
              you.
            </li>
            <li>
              <strong>Right to rectification</strong>: correct inaccurate or incomplete data.
            </li>
            <li>
              <strong>Right to erasure</strong>: request deletion of your account and all associated
              personal data ("right to be forgotten").
            </li>
            <li>
              <strong>Right to data portability</strong>: receive your data in a structured,
              machine-readable format.
            </li>
            <li>
              <strong>Right to object</strong>: object to processing based on legitimate interest.
            </li>
            <li>
              <strong>Right to restriction</strong>: request that we restrict processing of your
              data in certain circumstances.
            </li>
          </ul>
          <p>
            To exercise any of these rights, email us at:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will respond within 30 days.
          </p>
        </section>

        <section>
          <h2>12. Complaints</h2>
          <p>
            If you believe we have not handled your data lawfully, you have the right to lodge a
            complaint with:
          </p>
          <ul>
            <li>
              <strong>Switzerland</strong>: Federal Data Protection and Information Commissioner
              (FDPIC) —{' '}
              <a href="https://www.edoeb.admin.ch" target="_blank" rel="noopener noreferrer">
                edoeb.admin.ch
              </a>
            </li>
            <li>
              <strong>EU residents</strong>: the data protection authority in your country of
              residence.
            </li>
          </ul>
          <p>
            We would, however, appreciate the opportunity to address your concern directly first.
          </p>
        </section>

        <section>
          <h2>13. Changes to This Policy</h2>
          <p>
            We will update the "Last updated" date whenever this policy changes. For material
            changes, we will notify registered users by email. Continued use of the Service after
            changes constitutes your acceptance of the revised policy.
          </p>
        </section>

        <section>
          <h2>14. Contact</h2>
          <p>
            Data Controller: <strong>Mannar Hielal</strong>, Switzerland
            <br />
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </section>
      </LegalLayout>
    </>
  );
}
