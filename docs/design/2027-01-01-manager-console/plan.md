# Implementation plan: Timetable and manager console

Spec: [SPEC.md](SPEC.md). Tasks are GitHub issues under [#8](https://github.com/khgs2411/eden_website/issues/8).

## Order

1. [#41](https://github.com/khgs2411/eden_website/issues/41) Base styles, first, so the console is built on the corrected rules
2. [#25](https://github.com/khgs2411/eden_website/issues/25) Entry and shell
3. [#28](https://github.com/khgs2411/eden_website/issues/28) Change requests, which prove the shell with existing code
4. [#26](https://github.com/khgs2411/eden_website/issues/26) Classes
5. [#43](https://github.com/khgs2411/eden_website/issues/43) Templates and weekly times, which reuse the class form's fields and the Israel-time module
6. [#27](https://github.com/khgs2411/eden_website/issues/27) Documents and settings

One worker builds 1 to 3, and a second builds 4 to 6 on top of it.

## Checkpoints

- After 3: the console opens on staging for a manager, and the home page looks unchanged.
- After 6: the spec's "Done means" walk passes in a real browser on staging.

## Risks

| Risk | What limits it |
| --- | --- |
| The fake ClassKit accepts a call the real one refuses | The staging walk makes every write for real |
| Moving the base styles changes the home page | Computed styles compared before and after |
| Classes shown at the wrong hour | One Israel-time module, tested across a daylight-saving change |
