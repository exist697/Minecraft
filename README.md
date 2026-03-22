# 🟩 MineWeb

A Minecraft-inspired voxel sandbox built with **React**, **Three.js**, and **Vite**. Playable in the browser, deployable on Vercel in 2 minutes.

## Features

- **Procedural world** — Infinite terrain with hills, caves, beaches, snowy mountains
- **10+ block types** — Grass, dirt, stone, wood, leaves, sand, snow, cobblestone, planks, water
- **Build & destroy** — Left click break, right click place
- **Trees & caves** — Auto-generated landscape features
- **Physics** — Gravity, jumping, collision, sprint
- **Chunk system** — Dynamic loading/unloading for performance
- **Clean architecture** — Modular engine + React UI

## Tech Stack

- **Vite** — Build tool, HMR, zero-config
- **React 18** — UI layer (title screen, HUD, pause menu)
- **Three.js** — 3D rendering engine
- **Simplex Noise** — Procedural terrain generation

## Quick Start

```bash
git clone https://github.com/YOUR-USER/mineweb.git
cd mineweb
npm install
npm run dev
```

Open `http://localhost:5173`

## Deploy on Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → Import repo
3. It auto-detects Vite — click **Deploy**
4. Done. Share the link.

## Controls

| Action | Key |
|--------|-----|
| Move | `WASD` / `ZQSD` |
| Jump | `Space` |
| Sprint | `Shift` |
| Break block | `Left Click` |
| Place block | `Right Click` |
| Select block | `1-9` / `Scroll` |
| Pause | `Escape` |

## Project Structure

```
mineweb/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Root component + game lifecycle
│   ├── styles.css             # All styles
│   ├── engine/
│   │   ├── GameEngine.js      # Core engine (scene, loop, events)
│   │   ├── World.js           # Terrain, chunks, meshing
│   │   ├── Player.js          # Movement, physics, raycasting
│   │   ├── blocks.js          # Block type registry
│   │   └── noise.js           # Simplex noise
│   └── ui/
│       ├── TitleScreen.jsx    # Start screen
│       ├── HUD.jsx            # Hotbar + debug info
│       └── PauseScreen.jsx    # Pause overlay
```

## License

MIT
