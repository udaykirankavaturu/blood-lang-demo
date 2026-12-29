# blood-lang-demo

A tiny blood bank, written to explore [Blood](https://github.com/anomalyco/blood),
a pre-alpha language that compiles to native code and WebAssembly.
Built with Blood 0.0.26; expect later versions to break it. A toy, not medical software.

## Run it

Linux needs Clang 16+; macOS needs the Xcode Command Line Tools.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"

blood run
blood test
```

## Life engine swap

[`life/`](life/README.md) is a second demo: the Game of Life in the browser, switching between
JavaScript and Blood (as WebAssembly) while it runs. Open `life/web/index.html` to play.

## What to look at in the blood bank

| Feature | Where |
|---|---|
| Enums, exhaustive `match`, `@derive`, refinement types | `src/types.blood` |
| Ownership, `linear` types, `errdefer`, typed failures, services | `src/bank.blood` |
| Structured concurrency with `race` | `src/courier.blood` |
| Wiring services with `provide`, `try`/`catch`, derived JSON | `src/main.blood` |
| Fake services, property testing, virtual time | `src/bank_tests.blood` |

## Break it on purpose

Each of these is worth trying to see how Blood responds:

1. In `Bank.dispatch`, delete the `errdefer` line. `blood check` refuses with
   `linear_not_consumed`: if screening failed, the bag would be lost.
2. In the same function, call `transfuse(move bag)` twice. You get `use_after_move`.
3. In `Bank.donate`, add `let bad: ShelfDays = 43`. It is refused at compile time,
   because `ShelfDays` is a `u64 where self <= 42`.
4. In `BloodType.can_give_to`, replace the Rh rule with `true`. It compiles,
   but the "27 of the 64 pairs" test fails and shows `36 != 27`.
