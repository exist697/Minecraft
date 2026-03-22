/**
 * Simplex Noise 2D — deterministic, seedable
 */
export class SimplexNoise {
  constructor(seed = Math.random()) {
    this.grad3 = [
      [1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
      [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
      [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],
    ]
    this.perm = new Uint8Array(512)
    const p = new Uint8Array(256)
    for (let i = 0; i < 256; i++) p[i] = i

    // Seeded shuffle
    let s = seed * 2147483647
    if (s <= 0) s += 2147483646
    for (let i = 255; i > 0; i--) {
      s = (s * 16807) % 2147483647
      const j = s % (i + 1)
      ;[p[i], p[j]] = [p[j], p[i]]
    }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255]
  }

  noise2D(x, y) {
    const F2 = 0.5 * (Math.sqrt(3) - 1)
    const G2 = (3 - Math.sqrt(3)) / 6
    const s = (x + y) * F2
    const i = Math.floor(x + s)
    const j = Math.floor(y + s)
    const t = (i + j) * G2
    const x0 = x - (i - t)
    const y0 = y - (j - t)
    const i1 = x0 > y0 ? 1 : 0
    const j1 = x0 > y0 ? 0 : 1
    const x1 = x0 - i1 + G2
    const y1 = y0 - j1 + G2
    const x2 = x0 - 1 + 2 * G2
    const y2 = y0 - 1 + 2 * G2
    const ii = i & 255
    const jj = j & 255

    const dot = (g, a, b) => g[0] * a + g[1] * b
    const contrib = (t0, gi, cx, cy) => {
      let v = t0 - cx * cx - cy * cy
      if (v < 0) return 0
      v *= v
      return v * v * dot(this.grad3[gi % 12], cx, cy)
    }

    const n0 = contrib(0.5, this.perm[ii + this.perm[jj]], x0, y0)
    const n1 = contrib(0.5, this.perm[ii + i1 + this.perm[jj + j1]], x1, y1)
    const n2 = contrib(0.5, this.perm[ii + 1 + this.perm[jj + 1]], x2, y2)

    return 70 * (n0 + n1 + n2)
  }
}
