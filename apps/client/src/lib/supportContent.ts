/**
 * The Support page's words (owner 2026-12-25). Every answer states what the app does today; the fees
 * come from the SDK, and `SupportPage.test` holds the link lifetimes to the server's e-mails.
 */

import { FEE_RATES } from '@crypto-dashboard/sdk';

export const SUPPORT_EMAIL = 'info@cryptopapertrade.com';
export const SUPPORT_DESCRIPTION =
  'Help with cryptopapertrade.com: password and verification e-mails, your data and account, practice orders and fees, lessons, and how to e-mail us.';

export interface SupportQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface SupportGroup {
  id: string;
  title: string;
  questions: readonly SupportQuestion[];
}

const percent = (rate: string) => `${Number((Number(rate) * 100).toFixed(3))}%`;

export const SUPPORT_GROUPS: readonly SupportGroup[] = [
  {
    id: 'account',
    title: 'Your account',
    questions: [
      {
        id: 'verify',
        question: 'The verification e-mail did not arrive',
        answer:
          'Look in your spam folder first. Then sign in and press "Resend verification email". The link in it lasts 24 hours.',
      },
      {
        id: 'password',
        question: 'I forgot my password',
        answer:
          'Press "Forgot password?" on the sign-in page. We e-mail you a link to choose a new one. It lasts 1 hour and works once.',
      },
      {
        id: 'data',
        question: 'How do I download my data?',
        answer:
          'Sign in, open the menu under your avatar, choose Settings, then "Download JSON" under Export My Data.',
      },
      {
        id: 'delete',
        question: 'How do I delete my account, and can I change my mind?',
        answer:
          'Open Settings from your avatar menu and choose "Delete account". We ask for your password. It takes 30 days, and you can cancel any time before then with "Cancel deletion" on the dashboard.',
      },
    ],
  },
  {
    id: 'trading',
    title: 'Practice trading',
    questions: [
      {
        id: 'first-trade',
        question: 'How do I place my first practice trade?',
        answer:
          'On the dashboard, choose a coin, type an amount in the order form and press the buy button. On a phone or tablet, press "Buy / Long" at the bottom to open the form. It is all practice money.',
      },
      {
        id: 'spot-perp',
        question: 'What is the difference between Spot and USDT Perpetual?',
        answer:
          'On Spot you buy the coin itself and can sell only what you hold. On USDT Perpetual you trade a contract that follows the price: you can go long or short, use leverage, and be liquidated.',
      },
      {
        id: 'fees',
        question: 'What fees are charged?',
        answer: `Spot: ${percent(FEE_RATES.spot.taker)} a trade. USDT Perpetual: ${percent(FEE_RATES.linear.maker)} for an order that waits in the book (maker) and ${percent(FEE_RATES.linear.taker)} for one that fills at once (taker). They are practice fees, taken from practice money.`,
      },
      {
        id: 'liquidation',
        question: 'Can my position be liquidated?',
        answer:
          'A USDT Perpetual position can: if the loss uses up the margin behind it, the app closes it. Coins you hold on Spot are never liquidated.',
      },
      {
        id: 'closed-browser',
        question: 'Do my orders still work when I close the browser?',
        answer:
          'Yes. Waiting orders, take-profits and stop-losses are watched by our server. To get an e-mail when a waiting limit or stop order fills while you are away, turn on "E-mail me when an order fills" in Settings. It is off unless you turn it on.',
      },
      {
        id: 'reset',
        question: 'How do I start over?',
        answer:
          'In Orders & Account, open its settings, press "Reset account", then "Confirm reset?". Your practice account starts again.',
      },
    ],
  },
  {
    id: 'learning',
    title: 'Lessons and everything else',
    questions: [
      {
        id: 'mistake',
        question: 'I found a mistake in a lesson, or a bug',
        answer:
          'When you are signed in, use the bug button (Report a bug) at the top of the screen. The last screen of a lesson also takes a rating and a comment. You can e-mail us too.',
      },
      {
        id: 'leaderboard',
        question: 'Who can see me on the leaderboard?',
        answer:
          'Others see your initials, picture and XP, never your name or e-mail. "Show me on the leaderboard" in your profile turns it on or off.',
      },
      {
        id: 'install',
        question: 'Can I install it on my phone?',
        answer:
          'Yes. Open the site in your phone\'s browser and choose "Add to Home Screen" (on iPhone it is in the Share menu).',
      },
    ],
  },
];

/** The jobs a learner can do alone. Data and deletion live in Settings, which needs a sign-in */
export const QUICK_FIXES = [
  { to: '/forgot-password', title: 'Reset your password', text: 'We e-mail you a new link.' },
  { to: '/login', title: 'Resend verification', text: 'Sign in, then press Resend.' },
  { to: '/dashboard', title: 'Download your data', text: 'Avatar menu, then Settings.' },
  { to: '/dashboard', title: 'Delete your account', text: 'Avatar menu, then Settings.' },
] as const;
