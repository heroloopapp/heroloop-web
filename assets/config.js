/* ============================================================================
   HeroLoop website settings
   ----------------------------------------------------------------------------
   This is the ONLY file you need to edit. Every price, link and name on every
   page comes from here. Save the file, then upload the whole site folder again.

   Anything left empty shows up as a dashed box on the page, so you can
   see at a glance what is still missing. The browser console also lists them.
   ============================================================================ */
window.HEROLOOP_CONFIG = {
  brand: 'HeroLoop',

  /* ---- price ---------------------------------------------------------------
     Shown everywhere as "$9.99/week" (and "about $1.43 a day" on the pricing
     card). Change it here AND on the Stripe price behind your Payment Link:
     the Stripe price is what customers are actually charged.
     For search engines, index.html also carries the price in its structured
     data block (application/ld+json); this file updates it in the browser,
     but if you change the price, change "price": "9.99" there too. */
  price: 9.99,
  currency: '$',
  currencyCode: 'USD',
  period: 'week',          // shown as "/week"

  /* ---- payment links (Stripe) -------------------------------------------------
     checkoutUrl : your Stripe Payment Link for the weekly subscription.
                   Stripe Dashboard > Payment Links > your link > Copy
                   (looks like https://buy.stripe.com/...).
                   While this is empty, every buy button shows "Opening soon"
                   and links nowhere, so the site can go live before payments.
     manageUrl   : Stripe's customer portal login link, where buyers cancel or
                   update their card. Stripe Dashboard > Settings > Billing >
                   Customer portal > copy the login link
                   (looks like https://billing.stripe.com/p/login/...).
     downloadUrl : optional. A direct link to HeroLoop.exe for the confirmation
                   page. Leave empty if buyers get the download link in the
                   license email sent after purchase. */
  checkoutUrl: 'https://buy.stripe.com/bJe6oH53A9iIg1548S5sA00',
  manageUrl: 'https://billing.stripe.com/p/login/bJe6oH53A9iIg1548S5sA00',
  downloadUrl: 'https://heroloop.org/download/HeroLoop.zip',
  discordUrl: 'https://discord.gg/EMkGjmuB3',   // community + support server
  notice: 'New: try HeroLoop free for 3 days, no card needed. Then $9.99/week, cancel anytime.',              // optional banner shown at the top of every page (empty = hidden)

  /* ---- who you are (used on the Terms, Privacy and Refund pages) ------------- */
  supportEmail: 'Limozzy1@gmail.com',
  legalName: 'Ozan Keles',           // your name or your company's legal name
  jurisdiction: 'the State of New Jersey, USA',        // e.g. the State of New York, USA

  /* ---- policy --------------------------------------------------------------- */
  refundDays: 7,           // refund window in days (Refund page, pricing card, FAQ)
  lastUpdated: 'November 18, 2026',   // date shown at the top of the legal pages

  /* ---- "what you get" list (pricing card and checkout) ---------------------- */
  included: [
    'HeroLoop for Windows 10 and 11: one file, nothing to install',
    'Nine activities: Quest, PvP, GvG, World Boss, Raid, Expedition, Invasion, Trials, Gauntlet',
    'Fishing, from the first cast to the last bait',
    'Hero switching by itself, with nothing to set up',
    'Steam and Kongregate (Chrome)',
    'One-click updates while you are subscribed',
    'One license key for one PC at a time',
    'Email support'
  ]
};
