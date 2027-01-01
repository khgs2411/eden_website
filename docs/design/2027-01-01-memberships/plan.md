# Plan: class cards, customers and managers

Spec: [SPEC.md](SPEC.md). Tickets are under [#10](https://github.com/khgs2411/eden_website/issues/10).

## Order

Two tracks side by side.

**Cards and customers**

1. [#33](https://github.com/khgs2411/eden_website/issues/33) Card types
2. [#34](https://github.com/khgs2411/eden_website/issues/34) The card on a customer, in requests and rosters, and merging

**Dancer and managers**

1. [#51](https://github.com/khgs2411/eden_website/issues/51) The dancer's card
2. [#35](https://github.com/khgs2411/eden_website/issues/35) Managers

`src/features/cards/` is built in the second track's first ticket for the ticket and spots, and in the first track for the rules (usable, covers). `copy.ts` and `screens.ts` get additions from both tracks and are merged by hand.

## Checkpoints

- Each track passes lint, build and tests, and its build is walked against real ClassKit before it lands.
- With both on staging, the spec's "Done means" walk passes in a real browser.

## Risks

| Risk | What limits it |
| --- | --- |
| An entry is taken twice or not returned | The staging walk reads the count after register, approve, cancel and remove |
| A merge loses a card without Eden noticing | The dialog names the lost card; a test covers it |
| The site loses its last manager | Own row can't be removed, and ClassKit refuses too |
