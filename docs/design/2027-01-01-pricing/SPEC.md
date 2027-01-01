# Spec: pricing page

Step 11 of the [roadmap](https://github.com/khgs2411/eden_website/issues/4), one ticket: [#36](https://github.com/khgs2411/eden_website/issues/36). The screen is the approved mockup's `pricing`.

## Objective

A visitor sees every price in one place and buys a class card by sending Eden a ready WhatsApp message. The site takes no payment.

**Done means**, on staging, in all three languages: a signed-out visitor opens `#/pricing` from the menu and reads the prices; each card's button opens WhatsApp with the right card and price written; a dancer with a card sees which row is theirs and how many entries are left.

## The page

- `#/pricing`, "מחירון", in the site menu. The head says that payment goes directly to Eden, not through the site.
- **Cards**, one row each, with entries, price per class, total, punched spots and a WhatsApp button:

| Card | Valid | Per class | Total |
| --- | --- | --- | --- |
| One entry | a single class | 80 | 80 |
| 8 entries | two months | 60 | 480 |
| 12 entries | three months | 50 | 600 |

- The foot says that cards are for Hip-Hop at Shenkin 17, one entry per class.
- **Classes and workshops**, as in the mockup: Vogue at BeStreet 80 with advance registration; Vogue in Ramat Gan 20 for residents and 40 for others, with the city's ticket link; open Hip-Hop 75 for Hip-Hop Club members and 150 for others; private class or closed group by arrangement, with a WhatsApp button. Classes registered on this site link to the lessons page.
- **Signed in with a usable card:** the row with the same number of entries as the card's total is marked "הכרטיסייה שלך", with the entries left and a link to the personal area. No row matches: nothing is marked.
- The prices show at once, without waiting for ClassKit, and stay if it fails.
- The personal area's "no card" line gains the link to this page.

## Where prices live

Prices, entries and validity are data in `src/data/site.ts`, next to the lesson cards; texts are in `src/i18n.ts`. The prices already on the lesson cards stay as they are. Changing a price is a change to the site, which Eden asks for from the site itself. Card types in the console carry no price, since ClassKit has no field for one.

The validity is a placeholder until Eden confirms it (#37).

## Testing

The page through its address: every card's total equals entries times price and reaches its WhatsApp message; the dancer's row is marked only for a matching card; the prices show when ClassKit fails.

## Out of scope

Online payment, and editing prices in the console.
