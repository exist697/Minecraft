import * as THREE from 'three'
import { World } from './World.js'
import { Player } from './Player.js'
import { HOTBAR } from './blocks.js'

const RENDER_DIST = 6

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas
    this.running = false
    this.pointerLocked = false
    this.keys = new Set()
    this.lastTime = 0
    this.chunkTimer = 0

    // Callbacks for React state updates
    this.onPointerLockChange = null
    this.onInfoUpdate = null

    this._init()
  }

  _init() {
    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(0x78b9e8)

    // Scene
    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.Fog(0x78b9e8, 25, RENDER_DIST * 16 - 8)

    // Camera
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 1000)

    // Lighting
    this.scene.add(new THREE.AmbientLight(0xc8d8f0, 0.7))

    const sun = new THREE.DirectionalLight(0xfff5e0, 1.0)
    sun.position.set(80, 150, 40)
    this.scene.add(sun)

    this.scene.add(new THREE.HemisphereLight(0x87CEEB, 0x445522, 0.35))

    // Block highlight wireframe
    const hlGeo = new THREE.BoxGeometry(1.005, 1.005, 1.005)
    const hlEdges = new THREE.EdgesGeometry(hlGeo)
    this.highlight = new THREE.LineSegments(
      hlEdges,
      new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.45 })
    )
    this.highlight.visible = false
    this.scene.add(this.highlight)

    // World & Player
    this.world = new World(42)
    this.player = new Player()

    // Spawn
    const spawnH = this.world.getSpawnHeight(0, 0)
    this.player.pos.set(0.5, spawnH, 0.5)
    this.player.applyToCamera(this.camera)

    // Generate initial chunks + first render
    this.world.updateLoadedChunks(this.scene, this.player.pos, RENDER_DIST)
    this.renderer.render(this.scene, this.camera)

    // Event listeners
    this._bindEvents()
  }

  _bindEvents() {
    // Resize
    this._onResize = () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight)
      this.camera.aspect = window.innerWidth / window.innerHeight
      this.camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', this._onResize)

    // Keyboard
    this._onKeyDown = (e) => {
      this.keys.add(e.code)
      if (e.code === 'Escape' && this.pointerLocked) {
        document.exitPointerLock()
      }
      // Hotbar 1-9
      if (e.code.startsWith('Digit')) {
        const n = parseInt(e.code[5])
        if (n >= 1 && n <= 9) this.player.selectedSlot = n - 1
      }
    }
    this._onKeyUp = (e) => this.keys.delete(e.code)
    window.addEventListener('keydown', this._onKeyDown)
    window.addEventListener('keyup', this._onKeyUp)

    // Mouse move
    this._onMouseMove = (e) => {
      if (document.pointerLockElement === this.canvas) {
        this.player.rotate(e.movementX, e.movementY)
      }
    }
    document.addEventListener('mousemove', this._onMouseMove)

    // Mouse click
    this._onMouseDown = (e) => {
      if (document.pointerLockElement !== this.canvas) {
        this.canvas.requestPointerLock()
        return
      }
      if (e.button === 0) {
        this.player.breakBlock(this.camera, this.world, this.scene)
      } else if (e.button === 2) {
        const blockType = HOTBAR[this.player.selectedSlot]
        this.player.placeBlock(this.camera, this.world, this.scene, blockType)
      }
    }
    this.canvas.addEventListener('mousedown', this._onMouseDown)
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault())

    // Scroll — cycle hotbar
    this._onWheel = (e) => {
      if (e.deltaY > 0) {
        this.player.selectedSlot = (this.player.selectedSlot + 1) % HOTBAR.length
      } else {
        this.player.selectedSlot = (this.player.selectedSlot + HOTBAR.length - 1) % HOTBAR.length
      }
    }
    this.canvas.addEventListener('wheel', this._onWheel)

    // Pointer lock change
    this._onPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === this.canvas
      if (this.onPointerLockChange) this.onPointerLockChange(this.pointerLocked)
    }
    document.addEventListener('pointerlockchange', this._onPointerLockChange)
  }

  // ── Start game loop ──
  start() {
    if (this.running) return
    this.running = true
    this.lastTime = performance.now()
    requestAnimationFrame((t) => this._loop(t))
  }

  _loop(now) {
    if (!this.running) return
    requestAnimationFrame((t) => this._loop(t))

    // Delta time
    let dt = (now - this.lastTime) / 1000
    this.lastTime = now
    if (dt > 0.1 || dt <= 0) dt = 1 / 60

    // Always update player (even if not pointer locked — so camera stays correct)
    this.player.update(dt, this.keys, this.world)
    this.player.applyToCamera(this.camera)

    // Highlight
    if (this.pointerLocked) {
      const hit = this.player.raycast(this.camera, this.world)
      if (hit) {
        this.highlight.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5)
        this.highlight.visible = true
      } else {
        this.highlight.visible = false
      }
    } else {
      this.highlight.visible = false
    }

    // Chunk updates (not every frame)
    this.chunkTimer += dt
    if (this.chunkTimer > 0.4) {
      this.world.updateLoadedChunks(this.scene, this.player.pos, RENDER_DIST)
      this.chunkTimer = 0
    }

    // Render always
    this.renderer.render(this.scene, this.camera)
  }

  // ── Request pointer lock ──
  requestPointerLock() {
    this.canvas.requestPointerLock()
  }

  // ── Cleanup ──
  destroy() {
    this.running = false
    window.removeEventListener('resize', this._onResize)
    window.removeEventListener('keydown', this._onKeyDown)
    window.removeEventListener('keyup', this._onKeyUp)
    document.removeEventListener('mousemove', this._onMouseMove)
    document.removeEventListener('pointerlockchange', this._onPointerLockChange)
    this.renderer.dispose()
  }
}
