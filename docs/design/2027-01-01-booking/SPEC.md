# Spec: Booking — V1

Status: approved under Liad's standing instruction of 2027-01-01 to carry the roadmap through without per-step approval

Roadmap step 5, [#9](https://github.com/khgs2411/eden_website/issues/9). The screens are the approved mockups (`index.html`, `home.patch` and `manage.html` in the mockups repository, [published here](https://khgs2411.github.io/mockups/?mockups=edendance)); this spec says how they behave.

## Objective

A dancer registers for a class from the site in one tap, and Eden decides, sees who is coming and marks who came.

**Done means**, on staging: a visitor sees the real upcoming classes on the home page and on the lessons page; signs in and registers; Eden sees the request in the console and approves it; the dancer sees the approval on the class and in the personal area, and cancels another registration; Eden adds a customer to a class, removes one, opens attendance, marks who came, adds a walk-in and a trial, and finishes. A full class can't be booked.

## Class data on the public site

- Classes come from ClassKit: public, published, from now to 13 weeks ahead, asked for by explicit range. Requested extra fields: category, custom data, cancellation cutoff, registered count.
- **The home page never waits for ClassKit.** Its content renders as today, and ClassKit loads after it, in its own chunk. The lazy account root supplies booking data upward the way it already supplies the session; the home components import no ClassKit code.
- Dates and times are Israel's on every device (`src/lib/israel-time.ts`).
- Data reloads after a registration or cancellation, and when the tab becomes visible again.

**What one class shows**, in this order, decided in one function:

| State | When | Shown |
| --- | --- | --- |
| Sold elsewhere | The class has a ticket link | "לרכישת כרטיס", opening that link |
| Approved | The dancer's registration is approved | "ההרשמה אושרה" and cancel |
| Pending | It waits for Eden | "ממתין לאישור" and cancel the request |
| Declined | The latest registration for the class was rejected | "הבקשה לא אושרה", no register button |
| Full | Registered count reached the places | "השיעור מלא" |
| Closed | ClassKit says registration is not open | "ההרשמה סגורה" |
| Open | Otherwise | Places left and "הרשמה" |

`canRegister` from ClassKit ignores a full class and a signed-out visitor, so the site applies the table itself. Pending requests hold no place. Cancel shows only while ClassKit says the registration can be cancelled; after the cutoff the drawer says cancellation has closed.

## Registering

- **Signed out:** the button leads to sign-in, and a successful sign-in, Google included, opens the lessons page.
- **Signed in:** one tap registers. The result is ClassKit's: approved or waiting, and the message says which.
- **Before the first registration** the account needs accepted terms and a name. If either is missing, the personal area opens, where both are already asked for.
- Cancelling an approved registration asks first. Withdrawing a request doesn't.
- A refusal says what happened in the site's language: full, already registered, closed, inactive account, or a general failure with a retry. The list reloads, so a class that filled meanwhile shows as full.
- A health declaration is not required to register.

## Lessons page (#29)

- `#/lessons`, in the site menu. Tickets in date order, as in the mockup, with a filter by style: all, Hip-Hop, Vogue. A style with no upcoming class has no filter button.
- The next four weeks show first; "עוד שיעורים" adds four more while there are any.
- "פרטים" opens the drawer: time, place, places left, how approval works for this class, and until when it can be cancelled.
- The WhatsApp group note stays at the end of the list. No classes: the mockup's empty message with the same link.
- **Personal area:** "ההרשמות שלי" lists upcoming registrations as tickets: approved, pending, declined, and "השיעור בוטל" when Eden cancelled the class. What the dancer cancelled doesn't show.

## Home page (#30)

- **Hero ticket:** the dancer's next approved class, or the nearest open one. Nothing upcoming: the mockup's empty ticket with the WhatsApp group link. Until data arrives its space is reserved, so the page doesn't jump.
- **Timetable section** (`#timetable`), first under Lessons: three weeks counted from today, so a Friday still shows the coming Sunday, a day strip, and each day's classes with their action. A week without classes says so about that week only. Section numbers shift by one.
- **Lesson tickets** in the Vogue and Hip-Hop groups show real classes: one ticket per name and place in that style, with the nearest date's class times, each with its action.
- While ClassKit loads, or if it fails, the group shows today's static cards. Once it has answered, a group without classes shows the empty line.
- The links on today's cards stay: Hip-Hop Club for the Hip-Hop group, WhatsApp for Vogue. Videos, notices, the private lesson cards and everything else on the page are unchanged.
- If ClassKit fails, the hero ticket and timetable say that classes couldn't load and offer a retry.

## Style, ticket link and note on a template (#48)

ClassKit has one category per class, and shows visitors only custom fields declared on the class's template. So the template form gains:

- **Style:** Hip-Hop, Vogue or other, kept as the category. The class form has it too.
- **Ticket link:** optional `https` address. Classes from this template are sold there and not booked on the site.
- **Note:** optional short line shown under the name, as typed ("בתשלום דרך אפליקציית BeStreet").

Link and note are visible custom fields on the template, beside the length field that is already there. A class without a template has neither.

## Requests and rosters (#31)

- `#/manage/requests`, permission `registrations.manage`. Its menu entry carries the number waiting.
- **Waiting:** who, phone, class, date, places left, approve and decline. Oldest first. Approving a full class is refused with the reason.
- **Handled:** the last 30 days' decisions, newest first: approved, declined, cancelled. A declined request for a class that hasn't started can still be approved, which is how a mistake is corrected.
- ClassKit keeps no reason for declining, so none is asked.
- **Class detail** gains its lists: waiting, with approve and decline, and registered, with remove. "הוספת לקוח/ה" searches customers and registers one, approved at once. The classes list gains a registered column.
- **Cancelled class:** everyone who was registered stays listed with a WhatsApp button that opens a ready message, because the site sends nothing itself. The button needs a phone number; without one the email shows.
- Use `registrationStatus`; ClassKit's `status` calls a cancelled registration rejected. A list range is by creation time, not class date, and a list stops silently at 1,000 rows, so a roster is asked for by class and history by a bounded range.

## Attendance (#32)

- Permission `attendance.manage`, inside the class detail, for a published class.
- **Open attendance** appears on the class's day, once cancellations have closed, so nobody can cancel a place that is already being marked. It also appears for a past class that was never marked. Everyone starts as absent.
- Opening closes registration. It happens once per class: opening again would reset the marks, so the button never returns.
- **While open:** a tick per person, saved at once and undone if saving fails; add a walk-in from the customers; add a trial with a name and an optional contact; finish.
- **Finish** asks first and says it can't be reopened. Marks can still be corrected afterwards.
- A walk-in takes no class-card entry. Cards belong to step 6.

## Customers (#49)

- `#/manage/customers`, permission `customers.read`. Name, phone and status, newest first; search by name, phone or email runs in ClassKit, and more rows load on request.
- **Detail:** contact details, whether they have an account, and upcoming classes with their state.
- **Add** and **edit** name, phone and email. **Deactivate** and **reactivate**; deactivating says that it blocks new registrations and leaves existing ones.
- Cards, card history and merging duplicates belong to step 6 ([#34](https://github.com/khgs2411/eden_website/issues/34)).

## Languages

Everything is in Hebrew, English and Russian. Site copy lives in `src/i18n.ts`, console copy in `src/features/manager/copy.ts`. What Eden types shows as typed.

## Project structure

```
src/features/booking/          home and lessons: types, context, state of a class, ticket, action, drawer, timetable, hero ticket
src/features/manager/requests/
src/features/manager/customers/   its picker is shared by rosters and attendance
src/features/manager/classes/     gains the roster and attendance
```

Conventions, commands and boundaries are the repository's own.

## Testing strategy

| Seam | Catches | Misses |
| --- | --- | --- |
| Pages rendered over the fake ClassKit (`tests/support`) | Each state's label and action, registering, refusals, gates, rosters, attendance rules, static cards on failure | A call the real ClassKit refuses |
| The state-of-a-class function through those pages | Order of the states | |
| A walk on staging in real Chrome | The real contract, layout, Israel times | Rare refusals |

The fakes follow ClassKit's real rules: capacity counts approved only, opening attendance twice resets it, ranges filter by creation time.

## Out of scope (deferred)

- Class cards and paid entries on registration, customers and attendance: step 6.
- Health declaration status on rosters: ClassKit doesn't offer it to managers yet.
- Messages to dancers on approval or cancellation: ClassKit sends none.
- A waiting list: ClassKit has none.
