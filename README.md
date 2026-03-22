# 🟩 MineWeb — Minecraft in Your Browser

A voxel-based sandbox game inspired by Minecraft, built entirely with **Three.js** and vanilla JavaScript. No build step needed — deploy anywhere that serves static files.

![MineWeb](https://img.shields.io/badge/Play-Online-4ade80?style=for-the-badge)

## 🎮 Features

- **Procedural terrain** — Infinite world generated with Simplex noise (hills, valleys, beaches, water)
- **Block types** — Grass, Dirt, Stone, Wood, Leaves, Sand, Water, Cobblestone, Planks
- **Build & Break** — Left click to destroy, right click to place
- **Trees** — Auto-generated across the landscape
- **Physics** — Gravity, jumping, collision detection
- **First-person controls** — Smooth mouse look + WASD/ZQSD movement
- **Chunk system** — Dynamic loading/unloading for performance
- **Fog** — Distance fog for atmosphere
- **Hotbar** — 9 block slots, scroll or number keys to switch

## 🚀 Deploy on Vercel

1. **Fork/clone this repo**
2. **Push to GitHub**
3. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repo
   - Framework: **Other**
   - Output directory: `public`
   - Click **Deploy**

That's it! Your game is live.

## 🖥️ Run Locally

```bash
# Just serve the public folder
npx serve public

# Or with Python
cd public && python3 -m http.server 8000
```

Open `http://localhost:3000` (or `8000`).

## 🎯 Controls

| Action | Key |
|--------|-----|
| Move | `WASD` / `ZQSD` |
| Jump | `Space` |
| Sprint | `Left Shift` |
| Break block | `Left Click` |
| Place block | `Right Click` |
| Select block | `1-9` or `Scroll` |
| Pause | `Escape` |

## 📁 Project Structure

```
minecraft-web/
├── public/
│   └── index.html    ← The entire game (single file!)
├── vercel.json       ← Vercel config
├── package.json
└── README.md
```

## 🛠️ Tech Stack

- **Three.js** (r128) — 3D rendering via CDN
- **Simplex Noise** — Procedural terrain generation
- **Vanilla JS** — Zero build tools, zero dependencies
- **HTML5 Pointer Lock API** — FPS mouse controls

## 📝 License

MIT — Do whatever you want with it!
