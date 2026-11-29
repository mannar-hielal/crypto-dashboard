/**
 * The voluntary tip, "the café" (owner 2026-11-29; first built 2026-11-28): the words, the three
 * choices, the PayPal.Me link and where the footer points. One place, so the whole feature can be
 * changed or removed together.
 */
export const TIP = {
  /** The section's id on the About page, and the footer link's #fragment */
  anchorId: 'tip',
  title: 'The café is open.',
  text: 'A voluntary, one-time tip. Nothing is sold, and everything here stays free.',
  legend: 'Choose a tip',
  url: 'https://paypal.me/mannarhielal',
  currency: 'CHF',
  /** Swiss café prices (owner 2026-11-29). `null`: the visitor types the amount on PayPal */
  choices: [
    { id: 'coffee', name: 'Coffee', amount: 7 },
    { id: 'combo', name: '+ Croissant', amount: 12 },
    { id: 'own', name: 'Surprise me', amount: null },
  ],
  defaultChoice: 'combo',
  footerLabel: 'Buy me a coffee',
  footerTo: '/about#tip',
} as const;

export type TipChoice = (typeof TIP.choices)[number];
export type TipChoiceId = TipChoice['id'];

/** The line under a choice's name */
export function tipPrice({ amount }: TipChoice): string {
  return amount === null ? 'you choose' : `${amount} ${TIP.currency}`;
}

export function tipButtonLabel({ amount }: TipChoice): string {
  return amount === null
    ? 'Choose the amount on PayPal'
    : `Tip ${amount} ${TIP.currency} with PayPal`;
}

/** PayPal.Me takes the amount and the currency code at the end of the address */
export function tipUrl({ amount }: TipChoice): string {
  return amount === null ? TIP.url : `${TIP.url}/${amount}${TIP.currency}`;
}
