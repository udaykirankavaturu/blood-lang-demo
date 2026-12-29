// The JavaScript engine: the same sliding window as `step` in src/life.blood.
// The branch-free last line matters: `=== 3 ? 1 : 0` was about 1.4x slower.
(function (root) {
  function step(src, dst, w, h) {
    for (let y = 0; y < h; y++) {
      const up = (y === 0 ? h - 1 : y - 1) * w;
      const mid = y * w;
      const down = (y + 1 === h ? 0 : y + 1) * w;
      let left = src[up + w - 1] + src[mid + w - 1] + src[down + w - 1];
      let here = src[up] + src[mid] + src[down];
      for (let x = 0; x < w; x++) {
        const next = x + 1 === w ? 0 : x + 1;
        const right = src[up + next] + src[mid + next] + src[down + next];
        const c = src[mid + x];
        // 1 when (neighbours | c) is 3, else 0.
        dst[mid + x] = ((((left + here + right - c) | c) ^ 3) - 1) >>> 31;
        left = here;
        here = right;
      }
    }
  }
  root.jsStep = step;
})(globalThis);
