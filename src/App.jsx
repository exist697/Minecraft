import React, { useState, useRef, useCallback, useEffect } from 'react'
import { GameEngine } from './engine/GameEngine.js'
import { TitleScreen } from './ui/TitleScreen.jsx'
import { HUD } from './ui/HUD.jsx'
import { PauseScreen } from './ui/PauseScreen.jsx'

export default function App() {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)

  const [screen, setScreen] = useState('title') // 'title' | 'loading' | 'game'
  const [pointerLocked, setPointerLocked] = useState(false)
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0, z: 0 })
  const [selectedSlot, setSelectedSlot] = useState(0)

  // Polling loop for React state sync (lightweight — doesn't affect game perf)
  useEffect(() => {
    if (screen !== 'game') return
    const interval = setInterval(() => {
      const engine = engineRef.current
      if (!engine) return
      const p = engine.player.pos
      setPlayerPos({ x: p.x, y: p.y, z: p.z })
      setSelectedSlot(engine.player.selectedSlot)
    }, 200)
    return () => clearInterval(interval)
  }, [screen])

  const handlePlay = useCallback(() => {
    setScreen('loading')

    // Allow the loading UI to paint before heavy work
    setTimeout(() => {
      try {
        const engine = new GameEngine(canvasRef.current)
        engineRef.current = engine

        engine.onPointerLockChange = (locked) => {
          setPointerLocked(locked)
        }

        engine.start()
        setScreen('game')

        // Request pointer lock after a small delay (browser requires user gesture)
        setTimeout(() => engine.requestPointerLock(), 100)
      } catch (err) {
        console.error('Failed to start game:', err)
        setScreen('title')
      }
    }, 80)
  }, [])

  const handleResume = useCallback(() => {
    engineRef.current?.requestPointerLock()
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => engineRef.current?.destroy()
  }, [])

  return (
    <div className="app">
      <canvas ref={canvasRef} id="game-canvas" />

      {screen === 'title' && <TitleScreen onPlay={handlePlay} />}

      {screen === 'loading' && (
        <div className="loading-screen">
          <div className="loading-spinner" />
          <p>Generating world...</p>
        </div>
      )}

      {screen === 'game' && (
        <>
          <HUD
            playerPos={playerPos}
            selectedSlot={selectedSlot}
            pointerLocked={pointerLocked}
          />
          {!pointerLocked && <PauseScreen onResume={handleResume} />}
        </>
      )}
    </div>
  )
}
