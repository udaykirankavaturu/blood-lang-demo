// One interface over every engine: `cur` is the live grid, `step()` advances it.
(function (root) {
  let blood;

  /** Compiles the Blood module. Call once before `makeEngine`. */
  async function loadBlood() {
    const bytes = Uint8Array.from(atob(root.BLOOD_WASM), (c) => c.charCodeAt(0));
    blood = (await WebAssembly.instantiate(bytes, {})).instance.exports;
    blood.__wasm_call_ctors?.();
  }

  function jsEngine(n) {
    let cur = new Uint8Array(n * n), next = new Uint8Array(n * n);
    return {
      get cur() { return cur; },
      step() { root.jsStep(cur, next, n, n); [cur, next] = [next, cur]; },
      free() {},
    };
  }

  function bloodEngine(n, call) {
    const size = n * n;
    const alloc = () => {
      const p = blood.blood_alloc(size, 16) >>> 0;
      if (!p) throw new Error("Blood ran out of memory");
      return p;
    };
    let a = alloc(), b = alloc();
    const view = (p) => new Uint8Array(blood.memory.buffer, p, size);
    view(a).fill(0);
    return {
      // A fresh view each time: growing WebAssembly memory detaches old ones.
      get cur() { return view(a); },
      step() {
        if (blood[call](a, size, b, size, n, n) !== 0) throw new Error(call + " refused the grid");
        [a, b] = [b, a];
      },
      free() { blood.blood_free(a, size); blood.blood_free(b, size); },
    };
  }

  const make = {
    js: jsEngine,
    blood: (n) => bloodEngine(n, "life_step"),
    simd: (n) => bloodEngine(n, "life_step_simd"),
  };

  /** Fills a grid with about 30% live cells, the same way for the same seed. */
  function seedGrid(cells, seed) {
    let s = seed >>> 0 || 1;
    for (let i = 0; i < cells.length; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      cells[i] = (s >>> 0) % 10 < 3 ? 1 : 0;
    }
  }

  root.Life = { loadBlood, makeEngine: (id, n) => make[id](n), engineIds: Object.keys(make), seedGrid };
})(globalThis);
