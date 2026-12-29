# Life engine swap

Conway's Game of Life with three engines you can switch between mid-game:

| Engine | What it is |
|---|---|
| JavaScript | `web/js-engine.js` |
| Blood | `step` in `src/life.blood`, the same algorithm, compiled to WebAssembly |
| Blood SIMD | `step_simd`, 16 cells at a time |

Open `web/index.html` in a browser; there is no server or install step. Each new cell
takes the colour of the engine that made it, so a switch is visible as it spreads.

## How fast?

Time per generation from the page's speed test, in headless Chromium on a 4-core Linux cloud VM:

| Grid | JavaScript | Blood | Blood SIMD |
|---|---|---|---|
| 128 × 128 | 68 µs | 51 µs | 25 µs |
| 512 × 512 | 0.94 ms | 0.77 ms | 0.21 ms |
| 1024 × 1024 | 3.74 ms | 3.13 ms | 0.76 ms |

Run it on your own device; these will differ. Two things worth knowing:

- **The algorithm mattered more than the language.** A first, naive JavaScript version was
  about 2.5 times slower than the one here, which made Blood look far better than it is.
- **SIMD is the real gain.** JavaScript has no SIMD, so that column is not like for like.

## Change it

```sh
cd life
blood test                              # rules, against a slow textbook version
./build.sh                              # rebuilds web/blood-engine.js; needs wasm-ld (LLVM's lld)
node --test test/engines.test.js        # all engines agree, even when switched mid-game
```

`web/blood-engine.js` is generated and committed, so the page works without Blood installed.
