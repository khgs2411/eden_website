# Spec: Timetable and manager console — V1

Status: approved under Liad's standing instruction of 2027-01-01 to carry the roadmap through without per-step approval

Roadmap step 4, [#8](https://github.com/khgs2411/eden_website/issues/8). The screens are the approved [manager mockup](https://khgs2411.github.io/mockups/?mockups=edendance) (`manage.html` in the mockups repository); this spec says how they behave.

## Objective

Eden runs her timetable, legal documents and settings from her own site, on a computer or a phone.

**Done means**, on staging: a manager signs in, creates a template, gives it a weekly time, sees the generated classes at the right Israel time, edits one, cancels one, publishes a draft class, publishes a new version of the terms and sees it on `#/terms`, changes the cancellation cutoff, and sends a change request. Someone who is not a manager can do none of it.

## The console and its entry (#25)

| Address | Screen |
| --- | --- |
| `#/manage` | Opens the classes screen |
| `#/manage/classes` | Classes |
| `#/manage/templates` | Templates and weekly times |
| `#/manage/documents` | Terms and health declaration |
| `#/manage/settings` | Settings |
| `#/manage/changes` | Change requests |

- The old `#manage` address opens `#/manage`, so Eden's bookmark keeps working.
- **Who gets in:** a signed-in person whose ClassKit context says `dashboard.can_enter`. Each screen also needs the permission for its own actions, and its nav entry is hidden without it. A button whose permission the account lacks is hidden too; `classes.delete` and `schedules.delete` are not part of ClassKit's manager role until an operator grants them. ClassKit enforces every permission again on the server.
- **Signed out:** the sign-in page shows, and a successful sign-in, Google included, returns to the console instead of the personal area.
- **Signed in without access:** a short message with a link home. Nothing of the console loads.
- A manager's site menu gains one entry, "ניהול", that opens the console.
- The console fills the window: no site header, footer or phone-width column. Navigation is at the side on a wide screen and a scrolling bar on top below 1000px. It carries the theme switch and a link back to the site.
- List and detail sit side by side on a wide screen. On a phone the detail replaces the list, with a way back.
- Only screens that work are in the navigation. Registrations and customers arrive with step 5, cards with step 6.
- The console is its own lazy chunk, copy included. Visitors and ordinary account holders never download it.
- Hebrew, English and Russian, like the rest of the site. What Eden types (class names, places) is shown as typed; ClassKit holds one text per class.

## Classes (#26)

- The list shows upcoming classes by date, with a switch to past ones: date, time, name, places and state (draft, published, cancelled).
- **New class:** from a template or from nothing. Choosing a template fills the name, place, places, length and approval rule. It is saved as a draft.
- **Publish**, **return to draft**, **edit**, **cancel** and **delete permanently**. Cancelling asks for an optional reason, kept for Eden: ClassKit shows it to nobody else. Only a cancelled class can be deleted. Deleting one that came from a weekly time offers to skip that date, ticked by default, and the skip is saved first, so the class isn't generated again.
- A class that has started, ended or been cancelled is read-only, as ClassKit reports it.
- **Approval rule:** every registration waits for Eden (the default), or card holders are approved at once.
- **Times are Israel times**, whatever the device's time zone. One module converts them, across daylight-saving changes.
- Every class is public and needs no card. Changing that belongs to step 6.

## Templates and weekly times (#43)

- A template holds a name, description, place, length, places and approval rule. It can be created, edited and switched off. ClassKit can't delete a template or switch one back on, so the mockup's "הפעלה" button is left out, and the confirmation says that switching off is permanent, that its weekly times stop making classes, and that existing classes stay. Switched-off templates sit behind a toggle and can't be chosen for a class.
- ClassKit templates have no length of their own, so it lives in a hidden number field the template declares in `customFields`, with its value in `customDefaults` (ClassKit refuses an undeclared key). 60 minutes when missing.
- Editing a template can also update upcoming generated classes, by a tick box. ClassKit leaves alone any field Eden changed on a class.
- **Weekly time:** days, start time, length, first date, optional last date, and how many classes to create now (1 to 52, 4 by default). Classes it creates are published at once, and the dialog says so.
- The weekly time shows its next dates; pressing one skips it or brings it back. A date that already has a class can't be skipped there, and the message points to the classes screen.
- **Create more** makes that many new classes, on the next dates that have no class and aren't skipped. ClassKit's `generationCount` is not "how many more": it covers the first N dates counted from the weekly time's first date, skipped ones included, up to 52 and within one year. So the console works out the N that reaches the last new date. When that passes what ClassKit allows, it creates nothing and says to open a new weekly time.
- **Pause or resume.** Resuming creates no classes. ClassKit generates on every activation and uses its own default when no count is sent, so the console sends 1, a date that already has its class.
- **Delete** removes every class it made, past ones included, so the dialog gives that warning and recommends pausing. The template of a weekly time can't be changed, because ClassKit would delete its classes.

## Documents and settings (#27)

- Two documents, terms and health declaration, each in three languages. Each has a title and Markdown text, a saved draft and a list of published versions.
- Publishing saves the text first, then asks for confirmation: new sign-ups see the new version, and earlier signatures stay on the text they signed.
- If the document changed elsewhere meanwhile, nothing is overwritten. Eden is told, keeps what she typed, and can load the newer draft.
- Leaving a document, language or screen with unsaved text asks first.
- Who signed the health declaration waits for a ClassKit addition and isn't shown.
- **Settings:** hours before class until which a dancer can cancel (0 to 8760), and a read-only list of the site's managers.

## Change requests (#28)

- The console lists the requests with their kind, date and status, and opens, edits, deletes and creates them, attachments included. It uses the existing request code.
- Picking a spot on the site stays on the site. The header drawer's "my requests" entry and the `#manage` sign-in sheet go away, replaced by the console.

## Base styles (#41)

The unlayered element rules in `src/index.css` move into Tailwind's base layer, and the workarounds for them go. The home page's computed styles don't change.

## Failures

- Every screen has a loading, an empty and a failed state with a retry.
- A failed write keeps the dialog and what was typed, and says what happened in the site's language. ClassKit's raw messages are not shown. Error codes map to copy in one table.
- After a write the list shows the server's answer. A button can't be pressed twice while its write runs.

## Structure

- `src/features/manager/`: the shell, one folder per screen, and the shared pieces (dialog, table, tabs, date list).
- `src/lib/page.ts` stays the owner of addresses; `src/lib/` gains the Israel-time module, which booking will use too.
- No new dependency.

## Testing

Through the public page with the existing fake ClassKit:

- The gate: signed out, no access and manager, and the old address.
- Each write sends what the form says, and a refused write keeps the form.
- Israel time on both sides of a daylight-saving change, from a device in another zone.
- Deleting a class skips its date first; if the skip fails, the class stays.
- A document conflict overwrites nothing.

The fake can't show that ClassKit accepts a call, nor layout. I check both in a real browser on staging, against the staging product.

## Boundaries

- **Always:** work goes to `staging`. Only the staging product's rows change.
- **Never:** touch the live product or `deploy-pages.yml`, or drop existing site content.

## Out of scope

Registrations, attendance and customers (step 5); cards (step 6); the public timetable (step 5); changing who is a manager; prices on classes.
