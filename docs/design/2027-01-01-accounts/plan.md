# Implementation plan: Accounts

Source spec: [SPEC.md](SPEC.md). Tasks are tracked in GitHub Issues under [#7](https://github.com/khgs2411/eden_website/issues/7).

## Decisions

- One worker builds all five tickets in order, one commit each. They share the page addresses, the account state and the copy file, so running them side by side would only create conflicts.
- Documents come before the profile, because the details page also asks for a missing terms acceptance.
- Password reset comes last: nothing depends on it, and demo2 already has it working.

## Tickets, in order

1. [#20](https://github.com/khgs2411/eden_website/issues/20) Page addresses and SDK upgrade
2. [#21](https://github.com/khgs2411/eden_website/issues/21) Sign-up, sign-in and sign-out
3. [#23](https://github.com/khgs2411/eden_website/issues/23) Terms and health declaration
4. [#24](https://github.com/khgs2411/eden_website/issues/24) Profile
5. [#22](https://github.com/khgs2411/eden_website/issues/22) Password reset

## Checkpoint

Merge into `staging`, then walk the spec's "done means" there in all three languages. Liad doesn't need password reset proven on staging, so it doesn't hold this step up.

## Risks

| Risk | Mitigation |
| --- | --- |
| The SDK upgrade breaks managers' change requests | It is the first ticket, and the existing feedback tests cover it |
| Google's return lands on a page address that the hash already uses | #20 covers the return explicitly, and it is checked on staging |
