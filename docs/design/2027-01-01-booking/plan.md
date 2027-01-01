# Implementation plan: Booking

Spec: [SPEC.md](SPEC.md). Tasks are GitHub issues under [#9](https://github.com/khgs2411/eden_website/issues/9).

## Order

Two tracks that share no source file except the class form, run side by side.

**Dancers**

1. [#48](https://github.com/khgs2411/eden_website/issues/48) Style, ticket link and note, which the public screens read
2. [#29](https://github.com/khgs2411/eden_website/issues/29) Lessons page, which brings the booking data and the ticket
3. [#30](https://github.com/khgs2411/eden_website/issues/30) Home page, which reuses both

**Eden**

1. [#49](https://github.com/khgs2411/eden_website/issues/49) Customers, whose picker the next two use
2. [#31](https://github.com/khgs2411/eden_website/issues/31) Requests and rosters
3. [#32](https://github.com/khgs2411/eden_website/issues/32) Attendance

Each track works in its own test fake: dancers in `tests/support/fake-class-kit.ts`, Eden in `tests/support/fake-console.ts`.

## Checkpoints

- Each track passes lint, build and tests, and walks its own screens on staging.
- With both on staging, the spec's "Done means" walk passes in a real browser.

## Risks

| Risk | What limits it |
| --- | --- |
| The home page slows down or loses content | ClassKit stays out of the first chunk; the page is compared with the live site, in Hebrew at 430px, outside the changed sections |
| The fake ClassKit accepts what the real one refuses | The staging walk makes every write for real |
| Opening attendance twice wipes the marks | One test proves it is never sent again |
| A list is cut short without a word at 1,000 rows | Rosters are asked for by class, history by a bounded range |
