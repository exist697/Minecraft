import React, { useEffect, useRef } from 'react'
import { BlockDefs, HOTBAR } from '../engine/blocks.js'

function BlockIcon({ blockType }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const def = BlockDefs[blockType]
    if (!def) return

    const w = 40, h = 40

    // Top face
    ctx.fillStyle = '#' + (def.top).toString(16).padStart(6, '0')
    ctx.fillRect(0, 0, w, 15)

    // Side face
    ctx.fillStyle = '#' + (def.side).toString(16).padStart(6, '0')
    ctx.fillRect(0, 15, w, h - 15)

    // Highlights
    ctx.fillStyle = 'rgba(255,255,255,0.12)'
    ctx.fillRect(0, 0, w / 2, h)
    ctx.fillStyle = 'rgba(0,0,0,0.1)'
    ctx.fillRect(w / 2, 0, w / 2, h)

    // Bottom edge
    ctx.fillStyle = '#' + (def.bottom).toString(16).padStart(6, '0')
    ctx.fillRect(0, h - 4, w, 4)
  }, [blockType])

  return <canvas ref={canvasRef} width={40} height={40} className="block-icon" />
}

export function HUD({ playerPos, selectedSlot, pointerLocked }) {
  return (
    <>
      {/* Crosshair */}
      {pointerLocked && (
        <div className="crosshair">
          <div className="crosshair-h" />
          <div className="crosshair-v" />
        </div>
      )}

      {/* Debug info */}
      <div className="debug-info">
        <span>MineWeb v2.0</span>
        <span>
          {playerPos.x.toFixed(1)} / {playerPos.y.toFixed(1)} / {playerPos.z.toFixed(1)}
        </span>
        <span>{BlockDefs[HOTBAR[selectedSlot]]?.name}</span>
        {!pointerLocked && <span className="hint-text">Click to play</span>}
      </div>

      {/* Hotbar */}
      <div className="hotbar-wrap">
        <div className="hotbar">
          {HOTBAR.map((blockType, i) => (
            <div key={i} className={`hotbar-slot ${i === selectedSlot ? 'active' : ''}`}>
              <span className="slot-num">{i + 1}</span>
              <BlockIcon blockType={blockType} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
