import React from 'react'

export function TitleScreen({ onPlay }) {
  return (
    <div className="title-screen">
      <div className="title-bg" />
      <div className="title-content">
        <h1 className="title-logo">
          <span className="title-mine">MINE</span>
          <span className="title-web">WEB</span>
        </h1>
        <p className="title-sub">A voxel sandbox in your browser</p>

        <button className="play-btn" onClick={onPlay}>
          <span className="play-icon">▶</span>
          PLAY
        </button>

        <div className="controls-grid">
          <div className="control-group">
            <kbd>WASD</kbd> <span>Move</span>
          </div>
          <div className="control-group">
            <kbd>Space</kbd> <span>Jump</span>
          </div>
          <div className="control-group">
            <kbd>Shift</kbd> <span>Sprint</span>
          </div>
          <div className="control-group">
            <kbd>LClick</kbd> <span>Break</span>
          </div>
          <div className="control-group">
            <kbd>RClick</kbd> <span>Place</span>
          </div>
          <div className="control-group">
            <kbd>1-9</kbd> <span>Select</span>
          </div>
        </div>
      </div>
    </div>
  )
}
