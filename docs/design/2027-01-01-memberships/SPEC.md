# Spec: class cards, customers and managers

Step 10 of the [roadmap](https://github.com/khgs2411/eden_website/issues/4). Screens follow the approved mockups; the team screen is new and uses the console's existing parts.

## Objective

Eden sells class cards herself and keeps them on the site: what each dancer has left, what was used and when. Dancers see their own card.

**Done means**, on staging: Eden creates a card type and gives it to a dancer; the dancer sees it in the personal area; approving the dancer's request takes one entry and cancelling returns it; Eden corrects the count, replaces and cancels a card; a customer added by hand is merged into the account the dancer opened later; Eden adds a second manager and removes them.

## Words

- **Card type:** what is sold, such as 8 entries for 60 days. **Card:** one customer's own. A customer holds one card at a time.
- **Usable card:** active, started, not expired, and with an entry left when it counts entries.
- A card **covers** a class when its type is for all classes, or for the template the class came from.

## Card types (#33)

`#/manage/cards`, "כרטיסיות", permission `memberships.read`; writing needs `memberships.manage`.

- List: name, entries, validity, classes. Empty state as in the mockup.
- Form: name, entries (empty is unlimited), validity in days (empty is unlimited), all classes or one template, and "הכניסות מתמלאות מחדש ב-1 בכל חודש", offered only when entries are counted.
- Entries and validity decide ClassKit's mode, fixed at creation: both is `limited_stock`, entries only `stock`, days only `limited`, neither `infinite`. So editing offers only the fields the type was created with, and a line says that a different kind needs a new type.
- Changing entries or validity affects new cards. Changing the name or the classes reaches cards already given, so the form says both.
- Switching a type off asks first, because it can't be switched on again. Existing cards keep working. Types that are off stay at the end of the list, marked, without a form.
- **Who holds it now:** name, entries left, valid until, linking to the customer. ClassKit has no list of all cards, so this reads customers' cards one by one, a few at a time, once per visit to the screen, and shows that it is loading.

## Card on a customer (#34)

In the customer detail, as in the mockup:

- **The card:** entries left, type, valid until, punched spots. A card without an end date says so. A card that does not count entries says so and has no spots. An expired or used-up card is shown as such, not as missing.
- **Give or replace:** choose a type; "valid until" is filled from the type's days and can be changed. Replacing says what is left on the current card and that it is lost. The card is valid through the end of that day in Israel.
- Always use `memberships.setForCustomer`. `grantToCustomer` is refused while any earlier card is on file, an expired one included.
- **+ entry / − entry**, permission `memberships.adjust_stock`, for cards that count entries. − is off at zero.
- **Cancel the card** asks first and says how many entries are lost.
- **History:** date, what happened, and the change in entries, newest first, with the class's name and date where there is one. Rows that changed nothing because a request is still waiting are left out. The latest 100 rows are read.
- **Delete a customer**, permission `customers.delete`: asks first, and says that upcoming registrations are cancelled and access to the site is closed for good.

## Cards in requests and rosters (#34)

- A request shows the customer's card: entries left, "הכרטיסייה לא כוללת את השיעור", or "בלי כרטיסייה".
- ClassKit ties a request to the card held when it was sent. When the customer has a usable covering card and the request isn't tied to it, the row says "הבקשה נשלחה לפני הכרטיסייה, ולא תרד כניסה באישור", and the customer's "− entry" settles it.
- Approving, adding to a class and removing from it say what happens to the entry, from the registration's own data: an entry was taken, returned, or nothing changed.

## Merging a duplicate (#34)

For a customer added by hand who later opened an account.

- "מיזוג כפילות" shows on a customer with an account. Eden picks the duplicate among customers without one.
- ClassKit's preview then shows what moves (registrations, card, history) and any detail that differs between the two. Name, email and phone: a value only one side has is taken; when both differ Eden chooses, with the account's value preselected. Conflicting extra data keeps the account's value.
- When both have a card, the account's card stays and the dialog names the other card and how many entries are lost.
- The merge can't be undone, and the dialog says so before the button.
- A preview that expired or went stale is loaded again and shown again before merging. A retry after a lost answer sends the same request key, so it can't merge twice.

## The dancer's card (#51)

- **Personal area:** the card as a ticket, above the registrations: entries left, type, which classes, valid until, spots. Without a usable card: "אין כרגע כרטיסייה פעילה". The pricing link joins with #36.
- **Hero ticket:** "נותרו 5 כניסות מתוך 12" when the class shown is covered by a card that counts entries.
- Use the profile's `active_grant`, which ClassKit has already checked is usable. The card is read again after registering or cancelling.
- If it fails to load, the personal area says so for the card alone and offers a retry. The home page just leaves the line out.
- In all three languages.

## Managers (#35)

`#/manage/team`, "ניהול האתר", permission `product_user_roles.manage`.

- Lists who manages the site: name and email. Eden's own row is marked and can't be removed, so the site always keeps a manager.
- **Add:** search people who have an account, choose one, confirm. The dialog says that a manager can do everything Eden can, including adding managers.
- **Remove** asks first, then gives the person the ordinary `user` role; their account, registrations and card stay.
- One role only. ClassKit opens classes, requests and attendance to the full manager role, so a smaller role would not be able to open those screens.

## Structure

```text
src/features/cards/             usable, covers, the card ticket with its spots; used by both sides
src/features/manager/cards/     card types, and the card on a customer
src/features/manager/customers/ gains merge and delete
src/features/manager/team/
```

Standing rules: [CONSTRAINTS.md](../../../CONSTRAINTS.md), the [console spec](../2027-01-01-manager-console/SPEC.md) and the [booking spec](../2027-01-01-booking/SPEC.md).

## Testing

Through the screens, with the fake ClassKit. Each proves a rule: the four modes from the form; replacing uses set; what each card state shows; a request tied to another card warns; merge choices, stale preview and retry key; own row not removable. The fake can't prove that entries really move, so every write is made once on staging.

## Out of scope

- Selling or paying on the site; the pricing page (#36).
- Limited manager roles.
- A card column in the customers list: ClassKit has no list of all cards.
- Several cards at once, and freezing a card.
