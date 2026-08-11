import React, { useEffect, useRef, useState } from 'react'
import './Opening3DAnimation.css'

export default function Opening3DAnimation({ forceShow = false, onClose = () => {} }) {
  const [visible, setVisible] = useState(true)
  const [stage, setStage] = useState('charging') // 'charging' | 'opening' | 'revealed'
  const [progress, setProgress] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const canvasRef = useRef(null)
  const audioCtxRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  // Always run intro when website is opened or refreshed
  useEffect(() => {
    setVisible(true)
    setStage('charging')
    setProgress(0)

    const handleTrigger = () => {
      setVisible(true)
      setStage('charging')
      setProgress(0)
    }

    window.addEventListener('serc-trigger-3d-intro', handleTrigger)
    return () => window.removeEventListener('serc-trigger-3d-intro', handleTrigger)
  }, [forceShow])

  // Mouse move handler for 3D tilt
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window
      mouseRef.current.targetX = (e.clientX / innerWidth - 0.5) * 2
      mouseRef.current.targetY = (e.clientY / innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Web Audio Synth for chimes & sound effects
  const playSoundEffect = (type) => {
    if (!soundEnabled) return
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === 'suspended') {
        ctx.resume()
      }

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      const now = ctx.currentTime

      if (type === 'charge') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(220, now)
        osc.frequency.exponentialRampToValueAtTime(880, now + 10.0)
        gain.gain.setValueAtTime(0.05, now)
        gain.gain.linearRampToValueAtTime(0.18, now + 8.0)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 11.0)
        osc.start(now)
        osc.stop(now + 11.0)
      } else if (type === 'burst') {
        // Sci-fi burst chord
        const freqs = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
        freqs.forEach((f) => {
          const o = ctx.createOscillator()
          const g = ctx.createGain()
          o.type = 'triangle'
          o.frequency.setValueAtTime(f, now)
          o.frequency.exponentialRampToValueAtTime(f * 1.5, now + 0.8)
          g.gain.setValueAtTime(0.1, now)
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.9)
          o.connect(g)
          g.connect(ctx.destination)
          o.start(now)
          o.stop(now + 0.9)
        })
      } else if (type === 'whoosh') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(120, now)
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.6)
        gain.gain.setValueAtTime(0.25, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)
        osc.start(now)
        osc.stop(now + 0.6)
      }
    } catch (e) {
      console.warn('Audio not initialized yet', e)
    }
  }

  // Progress counter and phase transitions (6 to 7 seconds duration)
  useEffect(() => {
    if (!visible) return

    playSoundEffect('charge')

    let currentProg = 0
    const interval = setInterval(() => {
      currentProg += 0.72 // Total ~6.5 seconds duration
      if (currentProg >= 70 && stage === 'charging') {
        setStage('opening')
        playSoundEffect('burst')
      }
      if (currentProg >= 100) {
        currentProg = 100
        clearInterval(interval)
        setTimeout(() => {
          setStage('revealed')
          playSoundEffect('whoosh')
          sessionStorage.setItem('serc_has_seen_3d_intro', 'true')
          setTimeout(() => {
            setVisible(false)
            onClose()
          }, 600)
        }, 350)
      }
      setProgress(Math.min(Math.floor(currentProg), 100))
    }, 40)

    return () => clearInterval(interval)
  }, [visible])

  // Canvas 3D rendering loop (3D Wireframe Cube, Crystal Core, Stars, Particles)
  useEffect(() => {
    if (!visible || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    // Generate 3D Particle Stars
    const particleCount = 180
    const particles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1600,
      z: Math.random() * 1000 + 1,
      size: Math.random() * 2 + 1,
      color: ['#8b5cf6', '#3b82f6', '#06b6d4', '#f59e0b', '#ec4899'][Math.floor(Math.random() * 5)],
      speedZ: Math.random() * 2 + 1.5,
    }))

    // 3D Cube vertices (centered at 0,0,0)
    const cubeSize = 130
    const rawVertices = [
      [-cubeSize, -cubeSize, -cubeSize],
      [cubeSize, -cubeSize, -cubeSize],
      [cubeSize, cubeSize, -cubeSize],
      [-cubeSize, cubeSize, -cubeSize],
      [-cubeSize, -cubeSize, cubeSize],
      [cubeSize, -cubeSize, cubeSize],
      [cubeSize, cubeSize, cubeSize],
      [-cubeSize, cubeSize, cubeSize],
    ]

    // Edges connecting vertices
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ]

    let rotX = 0
    let rotY = 0
    let rotZ = 0

    // Render 3D Frame
    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Smooth mouse movement interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08

      const centerX = width / 2
      const centerY = height / 2
      const fov = 420

      // 1. Draw Starfield Particles
      particles.forEach((p) => {
        p.z -= p.speedZ + (stage === 'opening' ? 8 : 0)
        if (p.z <= 1) p.z = 1000

        const k = fov / p.z
        const px = p.x * k + centerX + mouseRef.current.x * 20
        const py = p.y * k + centerY + mouseRef.current.y * 20
        const size = p.size * k

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath()
          ctx.arc(px, py, Math.max(0.5, size), 0, Math.PI * 2)
          ctx.fillStyle = p.color
          ctx.globalAlpha = Math.min(1, 1 - p.z / 1000)
          ctx.fill()
        }
      })
      ctx.globalAlpha = 1.0

      // 2. Rotate 3D Cube
      const speed = stage === 'opening' ? 0.04 : 0.015
      rotX += speed + mouseRef.current.y * 0.01
      rotY += speed * 1.3 + mouseRef.current.x * 0.01
      rotZ += speed * 0.7

      // Project vertices
      const projected = rawVertices.map(([vx, vy, vz]) => {
        // Rotate X
        let y1 = vy * Math.cos(rotX) - vz * Math.sin(rotX)
        let z1 = vy * Math.sin(rotX) + vz * Math.cos(rotX)
        let x1 = vx

        // Rotate Y
        let x2 = x1 * Math.cos(rotY) + z1 * Math.sin(rotY)
        let z2 = -x1 * Math.sin(rotY) + z1 * Math.cos(rotY)
        let y2 = y1

        // Rotate Z
        let x3 = x2 * Math.cos(rotZ) - y2 * Math.sin(rotZ)
        let y3 = x2 * Math.sin(rotZ) + y2 * Math.cos(rotZ)
        let z3 = z2 + 500 // Distance offset

        // Explosive expansion if opening
        if (stage === 'opening') {
          x3 *= 1.4
          y3 *= 1.4
          z3 -= 80
        }

        const scale = fov / z3
        return {
          x: x3 * scale + centerX,
          y: y3 * scale + centerY,
          z: z3,
          scale,
        }
      })

      // Draw glowing 3D Cube Edges
      ctx.lineWidth = stage === 'opening' ? 4 : 2.5
      edges.forEach(([i1, i2]) => {
        const p1 = projected[i1]
        const p2 = projected[i2]

        const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y)
        if (stage === 'opening') {
          gradient.addColorStop(0, '#ec4899')
          gradient.addColorStop(0.5, '#f59e0b')
          gradient.addColorStop(1, '#06b6d4')
        } else {
          gradient.addColorStop(0, '#8b5cf6')
          gradient.addColorStop(0.5, '#6366f1')
          gradient.addColorStop(1, '#3b82f6')
        }

        ctx.strokeStyle = gradient
        ctx.shadowColor = '#6366f1'
        ctx.shadowBlur = 15
        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.stroke()
      })
      ctx.shadowBlur = 0

      // 3. Draw Core Floating Sphere / Hologram Glow
      const corePulse = Math.sin(Date.now() * 0.004) * 15
      const coreRadius = (45 + corePulse) * (stage === 'opening' ? 2 : 1)
      const coreGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        5,
        centerX,
        centerY,
        coreRadius + 30
      )
      coreGrad.addColorStop(0, '#ffffff')
      coreGrad.addColorStop(0.3, '#8b5cf6')
      coreGrad.addColorStop(0.7, 'rgba(99, 102, 241, 0.4)')
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)')

      ctx.beginPath()
      ctx.arc(centerX, centerY, coreRadius + 20, 0, Math.PI * 2)
      ctx.fillStyle = coreGrad
      ctx.fill()

      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
    }
  }, [visible, stage])

  const handleSkip = () => {
    playSoundEffect('whoosh')
    setStage('revealed')
    sessionStorage.setItem('serc_has_seen_3d_intro', 'true')
    setTimeout(() => {
      setVisible(false)
      onClose()
    }, 400)
  }

  if (!visible) return null

  return (
    <div className={`intro-3d-overlay ${stage}`}>
      {/* Split Doors for Reveal */}
      <div className="intro-door door-left"></div>
      <div className="intro-door door-right"></div>

      {/* 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="intro-3d-canvas" />

      {/* Futuristic HUD Controls */}
      <div className="intro-hud">
        {/* Top Header Bar */}
        <div className="hud-header">
          <div className="hud-brand">
            <span className="hud-dot pulsing"></span>
            <span className="hud-title">ECOMMERCE PLATFORM PORTAL</span>
          </div>
          <div className="hud-controls">
            <button
              className="hud-btn sound-btn"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            >
              {soundEnabled ? '🔊 Sound On' : '🔇 Mute'}
            </button>
            <button className="hud-btn skip-btn" onClick={handleSkip}>
              Skip ⚡
            </button>
          </div>
        </div>

        {/* Center Stage Info */}
        <div className="hud-center-content">
          <div className="hologram-ring ring-outer"></div>
          <div className="hologram-ring ring-inner"></div>

          <div className="hud-status-badge">
            {stage === 'charging' && '⚡ INITIALIZING 3D ENGINE'}
            {stage === 'opening' && '🚀 UNLOCKING RECOMMENDATIONS'}
            {stage === 'revealed' && '✨ WELCOME TO THE FUTURE'}
          </div>

          <h1 className="hud-hero-title">
            NEXT-GEN <span className="gradient-text">SHOPPING</span> EXPERIENCE
          </h1>

          <p className="hud-hero-sub">
            Powered by AI Recommendation Engine
          </p>

          {/* Floating 3D Category Chips */}
          <div className="hud-category-orbit">
            <span className="cat-chip c1">🎧 Audio</span>
            <span className="cat-chip c2">👟 Footwear</span>
            <span className="cat-chip c3">⌚ Wearables</span>
            <span className="cat-chip c4">💻 Workspace</span>
          </div>

          {/* Progress Bar & Counter */}
          <div className="hud-progress-wrap">
            <div className="hud-progress-bar">
              <div
                className="hud-progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="hud-progress-text">
              <span>LOADING PORTAL...</span>
              <span className="progress-number">{progress}%</span>
            </div>
          </div>
        </div>

        {/* Bottom Footer Info */}
        <div className="hud-footer">
          <span>Move cursor to tilt 3D perspective</span>
          <span>Version 3.0 • WebGL Enhanced</span>
        </div>
      </div>
    </div>
  )
}
