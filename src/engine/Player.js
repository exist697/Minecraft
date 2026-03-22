import * as THREE from 'three'

const GRAVITY = -28
const JUMP_FORCE = 9.5
const TERMINAL_VEL = -50
const PLAYER_HEIGHT = 1.65
const PLAYER_EYE = 1.55
const PLAYER_RADIUS = 0.28
const WALK_SPEED = 4.8
const SPRINT_SPEED = 7.5
const RAY_STEP = 0.02
const RAY_MAX = 7

export class Player {
  constructor() {
    this.pos = new THREE.Vector3(0, 40, 0)
    this.vel = new THREE.Vector3(0, 0, 0)
    this.yaw = 0
    this.pitch = 0
    this.onGround = false
    this.selectedSlot = 0
  }

  // ── Physics update ──
  update(dt, keys, world) {
    if (dt <= 0 || dt > 0.1) return

    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? SPRINT_SPEED : WALK_SPEED

    // Movement direction
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw))
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw))
    const move = new THREE.Vector3()

    if (keys.has('KeyW') || keys.has('KeyZ')) move.add(forward)
    if (keys.has('KeyS')) move.sub(forward)
    if (keys.has('KeyA') || keys.has('KeyQ')) move.sub(right)
    if (keys.has('KeyD')) move.add(right)

    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed)

    // Gravity
    this.vel.y += GRAVITY * dt
    if (this.vel.y < TERMINAL_VEL) this.vel.y = TERMINAL_VEL

    // Jump
    if ((keys.has('Space')) && this.onGround) {
      this.vel.y = JUMP_FORCE
      this.onGround = false
    }

    // Move each axis independently (slide along walls)
    const newX = this.pos.x + move.x * dt
    if (!this._collides(world, newX, this.pos.y, this.pos.z)) {
      this.pos.x = newX
    }

    const newZ = this.pos.z + move.z * dt
    if (!this._collides(world, this.pos.x, this.pos.y, newZ)) {
      this.pos.z = newZ
    }

    const newY = this.pos.y + this.vel.y * dt
    if (!this._collides(world, this.pos.x, newY, this.pos.z)) {
      this.pos.y = newY
      this.onGround = false
    } else {
      if (this.vel.y < 0) this.onGround = true
      this.vel.y = 0
    }

    // Void reset
    if (this.pos.y < -30) {
      this.pos.set(0, world.getSpawnHeight(0, 0), 0)
      this.vel.set(0, 0, 0)
    }
  }

  // ── Mouse look ──
  rotate(dx, dy) {
    this.yaw -= dx * 0.002
    this.pitch -= dy * 0.002
    this.pitch = Math.max(-Math.PI * 0.49, Math.min(Math.PI * 0.49, this.pitch))
  }

  // ── Apply to camera ──
  applyToCamera(camera) {
    camera.position.set(this.pos.x, this.pos.y + PLAYER_EYE, this.pos.z)
    camera.rotation.order = 'YXZ'
    camera.rotation.y = this.yaw
    camera.rotation.x = this.pitch
  }

  // ── Collision detection ──
  _collides(world, x, y, z) {
    const minBX = Math.floor(x - PLAYER_RADIUS)
    const maxBX = Math.floor(x + PLAYER_RADIUS)
    const minBY = Math.floor(y)
    const maxBY = Math.floor(y + PLAYER_HEIGHT)
    const minBZ = Math.floor(z - PLAYER_RADIUS)
    const maxBZ = Math.floor(z + PLAYER_RADIUS)

    for (let bx = minBX; bx <= maxBX; bx++) {
      for (let by = minBY; by <= maxBY; by++) {
        for (let bz = minBZ; bz <= maxBZ; bz++) {
          if (!world.isSolid(bx, by, bz)) continue
          // AABB overlap
          if (
            x + PLAYER_RADIUS > bx && x - PLAYER_RADIUS < bx + 1 &&
            y + PLAYER_HEIGHT > by && y < by + 1 &&
            z + PLAYER_RADIUS > bz && z - PLAYER_RADIUS < bz + 1
          ) {
            return true
          }
        }
      }
    }
    return false
  }

  // ── Raycast from camera ──
  raycast(camera, world) {
    const dir = new THREE.Vector3()
    camera.getWorldDirection(dir)
    const origin = camera.position.clone()

    let prevX, prevY, prevZ

    for (let d = 0; d < RAY_MAX; d += RAY_STEP) {
      const x = Math.floor(origin.x + dir.x * d)
      const y = Math.floor(origin.y + dir.y * d)
      const z = Math.floor(origin.z + dir.z * d)

      const block = world.getBlock(x, y, z)
      if (block !== null && block !== 0 && block !== 7) {
        return { x, y, z, prevX, prevY, prevZ, block }
      }

      prevX = x
      prevY = y
      prevZ = z
    }

    return null
  }

  // ── Block actions ──
  breakBlock(camera, world, scene) {
    const hit = this.raycast(camera, world)
    if (!hit) return false
    world.setBlock(hit.x, hit.y, hit.z, 0)
    world.rebuildAt(scene, hit.x, hit.z)
    return true
  }

  placeBlock(camera, world, scene, blockType) {
    const hit = this.raycast(camera, world)
    if (!hit || hit.prevX === undefined) return false

    // Place block
    world.setBlock(hit.prevX, hit.prevY, hit.prevZ, blockType)

    // Undo if it collides with player
    if (this._collides(world, this.pos.x, this.pos.y, this.pos.z)) {
      world.setBlock(hit.prevX, hit.prevY, hit.prevZ, 0)
      return false
    }

    world.rebuildAt(scene, hit.prevX, hit.prevZ)
    return true
  }
}

export { PLAYER_HEIGHT, PLAYER_EYE }
