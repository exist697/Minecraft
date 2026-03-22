import * as THREE from 'three'
import { SimplexNoise } from './noise.js'
import { BlockType, BlockDefs, isBlockSolid, isBlockTransparent } from './blocks.js'

const CHUNK_SIZE = 16
const WORLD_HEIGHT = 80
const WATER_LEVEL = 22

// Face definitions: direction + quad corners + which color key to use
const FACES = [
  { dir: [ 0, 1, 0], corners: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]], ck: 'top',    ao: 1.0  },
  { dir: [ 0,-1, 0], corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]], ck: 'bottom', ao: 0.6  },
  { dir: [ 1, 0, 0], corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]], ck: 'side',   ao: 0.8  },
  { dir: [-1, 0, 0], corners: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]], ck: 'side',   ao: 0.75 },
  { dir: [ 0, 0, 1], corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]], ck: 'side',   ao: 0.85 },
  { dir: [ 0, 0,-1], corners: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]], ck: 'side',   ao: 0.7  },
]

export class World {
  constructor(seed = 42) {
    this.blocks = new Map()
    this.chunks = new Map()
    this.noise1 = new SimplexNoise(seed)
    this.noise2 = new SimplexNoise(seed * 3.14 + 17)
    this.noise3 = new SimplexNoise(seed * 2.71 + 31)
  }

  // ── Block access ──
  _key(x, y, z) { return `${x},${y},${z}` }

  getBlock(x, y, z) {
    if (y < 0 || y >= WORLD_HEIGHT) return null
    return this.blocks.get(this._key(x, y, z)) ?? null
  }

  setBlock(x, y, z, type) {
    if (y < 0 || y >= WORLD_HEIGHT) return
    if (type === BlockType.AIR) {
      this.blocks.delete(this._key(x, y, z))
    } else {
      this.blocks.set(this._key(x, y, z), type)
    }
  }

  isSolid(x, y, z) {
    return isBlockSolid(this.getBlock(x, y, z))
  }

  isTransparent(x, y, z) {
    return isBlockTransparent(this.getBlock(x, y, z))
  }

  // ── Terrain height ──
  getHeight(x, z) {
    // Multi-octave noise for varied terrain
    let h = 0
    h += this.noise1.noise2D(x * 0.005, z * 0.005) * 28    // continent scale
    h += this.noise1.noise2D(x * 0.02, z * 0.02) * 10       // hills
    h += this.noise2.noise2D(x * 0.05, z * 0.05) * 4        // bumps
    h += this.noise3.noise2D(x * 0.1, z * 0.1) * 1.5        // detail
    return Math.floor(h + 30)
  }

  // ── Chunk generation ──
  generateChunk(cx, cz) {
    const key = `${cx},${cz}`
    if (this.chunks.has(key) && this.chunks.get(key).generated) return
    if (!this.chunks.has(key)) this.chunks.set(key, { generated: false, mesh: null })

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = cx * CHUNK_SIZE + lx
        const wz = cz * CHUNK_SIZE + lz
        const h = this.getHeight(wx, wz)

        for (let y = 0; y < WORLD_HEIGHT; y++) {
          let type = BlockType.AIR

          if (y === 0) {
            type = BlockType.BEDROCK
          } else if (y < h - 5) {
            type = BlockType.STONE
          } else if (y < h - 1) {
            type = BlockType.DIRT
          } else if (y === h - 1 || y === h) {
            if (h <= WATER_LEVEL + 2) {
              type = BlockType.SAND
            } else if (h > 50) {
              type = BlockType.SNOW
            } else {
              type = y === h ? BlockType.GRASS : BlockType.DIRT
            }
          } else if (y <= WATER_LEVEL && y > h) {
            type = BlockType.WATER
          }

          // Caves (simple cheese cave with noise)
          if (y > 2 && y < h - 2 && type === BlockType.STONE) {
            const cave = this.noise3.noise2D(wx * 0.07 + y * 0.1, wz * 0.07)
            if (cave > 0.55) type = BlockType.AIR
          }

          // Ore veins (cobblestone as ore placeholder)
          if (type === BlockType.STONE && y < 30) {
            const ore = this.noise2.noise2D(wx * 0.15 + y * 0.2, wz * 0.15)
            if (ore > 0.7) type = BlockType.COBBLESTONE
          }

          if (type !== BlockType.AIR) {
            this.setBlock(wx, y, wz, type)
          }
        }

        // Trees — using deterministic noise, not Math.random()
        if (h > WATER_LEVEL + 3 && h < 48) {
          const treeChance = this.noise2.noise2D(wx * 0.5, wz * 0.5)
          if (treeChance > 0.65 && lx > 2 && lx < CHUNK_SIZE - 3 && lz > 2 && lz < CHUNK_SIZE - 3) {
            const treeH = 4 + Math.floor(Math.abs(this.noise1.noise2D(wx * 7.1, wz * 7.1)) * 3)
            this._placeTree(wx, h + 1, wz, treeH)
          }
        }
      }
    }

    this.chunks.get(key).generated = true
  }

  _placeTree(x, baseY, z, height) {
    // Trunk
    for (let dy = 0; dy < height; dy++) {
      this.setBlock(x, baseY + dy, z, BlockType.WOOD)
    }
    // Canopy
    const topY = baseY + height
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = -2; dy <= 1; dy++) {
          if (dx === 0 && dz === 0 && dy < 0) continue // trunk space
          const dist = Math.abs(dx) + Math.abs(dz) + Math.max(0, dy)
          if (dist > 3) continue
          if (dist === 3 && dy > 0) continue
          const bx = x + dx, by = topY + dy, bz = z + dz
          // Don't overwrite trunk
          if (this.getBlock(bx, by, bz) !== BlockType.WOOD) {
            this.setBlock(bx, by, bz, BlockType.LEAVES)
          }
        }
      }
    }
  }

  // ── Chunk meshing ──
  buildChunkMesh(cx, cz) {
    const positions = []
    const normals = []
    const colors = []
    const indices = []
    let vi = 0

    // Solid blocks
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        for (let y = 0; y < WORLD_HEIGHT; y++) {
          const wx = cx * CHUNK_SIZE + lx
          const wz = cz * CHUNK_SIZE + lz
          const block = this.getBlock(wx, y, wz)
          if (block === null || block === BlockType.AIR || block === BlockType.WATER) continue

          const def = BlockDefs[block]
          if (!def) continue

          for (const face of FACES) {
            const nx = wx + face.dir[0]
            const ny = y + face.dir[1]
            const nz = wz + face.dir[2]

            if (!this.isTransparent(nx, ny, nz)) continue

            const baseColor = def[face.ck] ?? def.top
            const color = new THREE.Color(baseColor)

            // Per-block hash for subtle variation
            const hash = Math.sin(wx * 12.9898 + y * 78.233 + wz * 45.164) * 43758.5453
            const variation = (hash - Math.floor(hash)) * 0.06 - 0.03
            color.r = Math.max(0, Math.min(1, color.r + variation))
            color.g = Math.max(0, Math.min(1, color.g + variation))
            color.b = Math.max(0, Math.min(1, color.b + variation))
            color.multiplyScalar(face.ao)

            for (const c of face.corners) {
              positions.push(wx + c[0], y + c[1], wz + c[2])
              normals.push(face.dir[0], face.dir[1], face.dir[2])
              colors.push(color.r, color.g, color.b)
            }
            indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3)
            vi += 4
          }
        }
      }
    }

    // Water pass — top faces only, lowered slightly
    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        for (let y = 0; y < WORLD_HEIGHT; y++) {
          const wx = cx * CHUNK_SIZE + lx
          const wz = cz * CHUNK_SIZE + lz
          if (this.getBlock(wx, y, wz) !== BlockType.WATER) continue
          const above = this.getBlock(wx, y + 1, wz)
          if (above === BlockType.WATER) continue // only top water surface

          const color = new THREE.Color(0x2288cc).multiplyScalar(0.7)
          const corners = FACES[0].corners
          for (const c of corners) {
            positions.push(wx + c[0], y + c[1] - 0.15, wz + c[2])
            normals.push(0, 1, 0)
            colors.push(color.r, color.g, color.b)
          }
          indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3)
          vi += 4
        }
      }
    }

    if (positions.length === 0) return null

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeBoundingSphere()

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true })
    return new THREE.Mesh(geo, mat)
  }

  // ── Dynamic chunk loading ──
  updateLoadedChunks(scene, playerPos, renderDist) {
    const pcx = Math.floor(playerPos.x / CHUNK_SIZE)
    const pcz = Math.floor(playerPos.z / CHUNK_SIZE)
    const r2 = (renderDist + 0.5) * (renderDist + 0.5)

    // Load nearby
    for (let dx = -renderDist; dx <= renderDist; dx++) {
      for (let dz = -renderDist; dz <= renderDist; dz++) {
        if (dx * dx + dz * dz > r2) continue
        const cx = pcx + dx
        const cz = pcz + dz
        const key = `${cx},${cz}`

        this.generateChunk(cx, cz)
        const chunk = this.chunks.get(key)

        if (!chunk.mesh) {
          const mesh = this.buildChunkMesh(cx, cz)
          if (mesh) {
            scene.add(mesh)
            chunk.mesh = mesh
          }
        }
      }
    }

    // Unload far
    for (const [key, chunk] of this.chunks) {
      const [cx, cz] = key.split(',').map(Number)
      if (Math.abs(cx - pcx) > renderDist + 2 || Math.abs(cz - pcz) > renderDist + 2) {
        if (chunk.mesh) {
          scene.remove(chunk.mesh)
          chunk.mesh.geometry.dispose()
          chunk.mesh.material.dispose()
          chunk.mesh = null
        }
      }
    }
  }

  // ── Rebuild a chunk mesh after block edit ──
  rebuildAt(scene, x, z) {
    const cx = Math.floor(x / CHUNK_SIZE)
    const cz = Math.floor(z / CHUNK_SIZE)
    this._rebuildOne(scene, cx, cz)

    // Rebuild neighbors if on edge
    const lx = ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    const lz = ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    if (lx === 0) this._rebuildOne(scene, cx - 1, cz)
    if (lx === CHUNK_SIZE - 1) this._rebuildOne(scene, cx + 1, cz)
    if (lz === 0) this._rebuildOne(scene, cx, cz - 1)
    if (lz === CHUNK_SIZE - 1) this._rebuildOne(scene, cx, cz + 1)
  }

  _rebuildOne(scene, cx, cz) {
    const key = `${cx},${cz}`
    const chunk = this.chunks.get(key)
    if (!chunk || !chunk.generated) return

    if (chunk.mesh) {
      scene.remove(chunk.mesh)
      chunk.mesh.geometry.dispose()
      chunk.mesh.material.dispose()
    }

    const mesh = this.buildChunkMesh(cx, cz)
    if (mesh) scene.add(mesh)
    chunk.mesh = mesh
  }

  // ── Spawn height ──
  getSpawnHeight(x, z) {
    const h = this.getHeight(x, z)
    return Math.max(h + 2, WATER_LEVEL + 2)
  }
}

export { CHUNK_SIZE, WORLD_HEIGHT, WATER_LEVEL }
