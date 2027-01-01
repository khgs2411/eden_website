# Spec: Accounts — V1

Status: approved (2027-01-01)

Roadmap step 3, [#7](https://github.com/khgs2411/eden_website/issues/7): tickets #20 to #24. The screens are the approved [mockups](https://khgs2411.github.io/mockups/?mockups=edendance); this spec says how they behave.

## Objective

A dancer opens an account on Eden's site with Google or an email, accepts the terms once, and keeps their details and health declaration in one place. Booking and memberships build on this account.

**Done means**, on staging, in Hebrew, English and Russian: a new person signs up with Google, and another with an email. Both accept the terms, fill in their name, sign the health declaration, sign out and sign back in. The second resets a forgotten password from a real email.

## Pages and addresses (#20)

Pages live in the hash, as `#manage` already does, because GitHub Pages serves only the home page's address.

| Address | Page |
| --- | --- |
| `#/auth` | Sign in, with a sign-up tab |
| `#/forgot` | Ask for a reset link |
| `#/reset` | Choose a new password |
| `#/profile` | Personal area |
| `#/terms` | Terms of service |
| `#/health` | Health declaration |

- `#/` marks a page. Every other hash (`#home`, `#lessons`, `#manage`) keeps today's behaviour, and an unknown page shows the home page. One small module reads the address; there is no router library.
- Back and forward work, and a new page starts at its top with the focus on its heading.
- The header's account button opens the personal area when signed in, and sign-in otherwise. The menu adds sign-in or the personal area, the two documents, and sign-out when signed in. Entries for the timetable and pricing arrive with those steps.
- A visitor who opens no account page still downloads no ClassKit code.
- The ClassKit SDK moves from v0.1.28 to v0.1.36. Managers' change requests keep working.

## Sign-up, sign-in and sign-out (#21)

- **Google** and **email with password**, on both tabs. Each method shows only when the ClassKit product allows it; the sign-up tab shows only when the product's sign-up is open.
- Creating an account needs the terms box ticked, by either method. Without it, the page says so and creates nothing.
- An email sign-up signs the person in. No confirmation email is sent, because ClassKit has none.
- An email that already has a ClassKit account, from any site, is told to sign in instead.
- A wrong email or password gives one message that doesn't say which was wrong.
- After signing in, the person lands in the personal area, also when returning from Google.
- When ClassKit ends a session, the person is signed out and asked to sign in again.

## Password reset (#22)

demo2 has this working in `src/features/booking/password-reset`; the contract is ClassKit's [password reset](https://github.com/khgs2411/class-kit/blob/master/docs/api/backend-api.md#password-reset).

- The request page takes an email and passes Cloudflare's bot check. Its answer is the same whether or not the account exists.
- The link opens `#/reset`, and its token leaves the address bar at once.
- A new password has 8 characters or more and at most 72 bytes, typed twice. Saving it ends every session, and the person signs in with it.
- An expired or used link offers a new one. Too many requests, a failed bot check and an unavailable email service each have their own message.
- The email is in Hebrew or English, the two ClassKit supports. Russian visitors get English.

## Terms and health declaration (#23)

- Both texts are ClassKit documents, `terms` and `health_declaration`, published per language. An unpublished one says so, and sign-up is then closed with an explanation, since there is nothing to accept.
- ClassKit's acceptance record is the only source for who accepted what. Nothing is copied into the profile.
- **Terms are accepted once.** Any accepted version counts, and a newer version doesn't ask again.
- The tick at sign-up is recorded as soon as the account is active. Someone signed in with no recorded acceptance, such as a new person who used the Google button on the sign-in tab, or after a failed save, accepts on the details page before going on.
- **Signing the health declaration is optional** in the personal area, as in the mockup. It shows the signed version, and when a newer one is published it offers to sign again.
- Whether a class needs either document is decided by the booking step (#9).

### Placeholder texts

Staging gets boilerplate terms and a boilerplate health declaration in three languages. Each opens with a visible line saying it is a draft, not the final text. They are never published on the live product: real texts are part of #37, and live sign-up (#38) waits for them.

## Profile (#24)

- A first sign-in asks for a name, which is required, and a phone number, which isn't.
- The personal area shows the email read-only and edits name, phone and birth date. A birth date can't be in the future. It is stored in the profile's metadata as `birth_date`, as on Noya's site.
- A failed save keeps what was typed and offers to try again.
- The mockup's membership card and lessons appear when their steps are built, not as empty boxes.

## Structure

- `src/features/account/`: the account pages and their state.
- `src/features/documents/`: reading and accepting documents.
- `src/lib/page.ts`: the page addresses.
- Copy goes in `src/i18n.ts` in all three languages. Visuals follow `docs/design-guide.md`: one phone-width column and the ticket language.

Commands are the repository's own; this step adds none.

## Testing

| Seam | Catches | Misses |
| --- | --- | --- |
| Pages rendered in `bun test` with a fake ClassKit client typed by the SDK | Every rule above: what each page shows, sends and refuses | Real ClassKit, layout, native focus |
| The staging site in a real browser | Google's return, the reset email, the bot check, three languages, both themes | Rare failures |

## Boundaries

- **Always:** work merges into `staging`, never `master`. Lint, tests and build pass first.
- **Ask first**, and approved with this spec:
  - Upgrade the ClassKit SDK to v0.1.36.
  - Turn on password reset for the `eden_website_staging` product.
  - Publish the placeholder documents on that product.
  - Set the public `VITE_TURNSTILE_SITE_KEY` variable on the repository, with the key demo2 uses, and pass it in the staging workflow. Liad adds the staging address to the Cloudflare widget's allowed hostnames.
- **Never:** change the live product or `deploy-pages.yml`, publish placeholder texts live, or drop existing site content.

## Before live sign-up opens

Email sign-up needs one change inside ClassKit, tracked there. It doesn't block staging, and it blocks #38.

## Out of scope

- Changing a password while signed in: not in the mockups; the SDK has it.
- Editing documents as a manager: #27. Managers reading signed declarations: needs ClassKit work first.
- Email confirmation: ClassKit has none.

## Open questions

None.
