import React from 'react'

export function PauseScreen({ onResume }) {
  return (
    <div className="pause-overlay" onClick={onResume}>
      <div className="pause-box">
        <div className="pause-icon">❚❚</div>
        <h2>PAUSED</h2>
        <p>Click anywhere to resume</p>
      </div>
    </div>
  )
}
