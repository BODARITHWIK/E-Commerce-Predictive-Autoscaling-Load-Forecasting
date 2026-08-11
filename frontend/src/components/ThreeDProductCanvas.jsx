import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ThreeDProductCanvas.css'

export default function ThreeDProductCanvas() {
  const canvasRef = useRef(null)
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let animationFrameId
    let rotationX = 0
    let rotationY = 0

    // Canvas size adjustment
    const setCanvasDimensions = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * (window.devicePixelRatio || 1)
      canvas.height = rect.height * (window.devicePixelRatio || 1)
    }

    setCanvasDimensions()
    window.addEventListener('resize', setCanvasDimensions)

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      mouseRef.current.targetX = (x / rect.width - 0.5) * 2
      mouseRef.current.targetY = (y / rect.height - 0.5) * 2
    }

    canvas.addEventListener('mousemove', handleMouseMove)

    // Particle system for 3D sphere / cube mesh
    const numPoints = 80
    const points = []
    const radius = 110

    for (let i = 0; i < numPoints; i++) {
      const phi = Math.acos(-1 + (2 * i) / numPoints)
      const theta = Math.sqrt(numPoints * Math.PI) * phi

      points.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        baseRadius: 3.5 + Math.random() * 2
      })
    }

    const render = () => {
      // Smooth interpolation for 3D mouse tilt
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08

      rotationY += 0.012 + mouseRef.current.x * 0.01
      rotationX += 0.008 + mouseRef.current.y * 0.01

      const w = canvas.width
      const h = canvas.height
      const cx = w / 2
      const cy = h / 2

      ctx.clearRect(0, 0, w, h)

      // Background subtle glow gradient
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.6)
      bgGrad.addColorStop(0, 'rgba(255, 63, 108, 0.12)')
      bgGrad.addColorStop(0.5, 'rgba(121, 40, 202, 0.06)')
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // Draw 3D outer orbital neon ring
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rotationY * 0.5)
      ctx.beginPath()
      ctx.ellipse(0, 0, radius * 1.5, radius * 0.5, Math.PI / 4, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255, 63, 108, 0.4)'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 12])
      ctx.stroke()
      ctx.restore()

      // Project & sort 3D points
      const projected = []

      points.forEach((p) => {
        // Rotate Y
        const cosY = Math.cos(rotationY)
        const sinY = Math.sin(rotationY)
        const x1 = p.x * cosY - p.z * sinY
        const z1 = p.x * sinY + p.z * cosY

        // Rotate X
        const cosX = Math.cos(rotationX)
        const sinX = Math.sin(rotationX)
        const y2 = p.y * cosX - z1 * sinX
        const z2 = p.y * sinX + z1 * cosX

        // Perspective scale factor
        const fov = 350
        const scale = fov / (fov + z2)
        const px = cx + x1 * scale
        const py = cy + y2 * scale

        projected.push({
          x: px,
          y: py,
          z: z2,
          scale,
          radius: p.baseRadius * scale
        })
      })

      // Sort points from back to front
      projected.sort((a, b) => b.z - a.z)

      // Connect 3D mesh lines
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x
          const dy = projected[i].y - projected[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 65) {
            ctx.beginPath()
            ctx.moveTo(projected[i].x, projected[i].y)
            ctx.lineTo(projected[j].x, projected[j].y)
            const alpha = (1 - dist / 65) * 0.35 * Math.min(projected[i].scale, projected[j].scale)
            ctx.strokeStyle = `rgba(255, 63, 108, ${alpha})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }
      }

      // Draw 3D Glowing Nodes
      projected.forEach((p) => {
        const alpha = Math.max(0.2, (p.scale - 0.5) / 0.8)
        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2)

        const nodeGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2)
        nodeGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`)
        nodeGrad.addColorStop(0.5, `rgba(255, 63, 108, ${alpha})`)
        nodeGrad.addColorStop(1, `rgba(121, 40, 202, 0)`)

        ctx.fillStyle = nodeGrad
        ctx.fill()
      })

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', setCanvasDimensions)
      canvas.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  const handleLaunch3DIntro = () => {
    window.dispatchEvent(new CustomEvent('serc-trigger-3d-intro'))
  }

  return (
    <div className="threed-banner-wrap">
      <div className="threed-banner-card">
        <canvas ref={canvasRef} className="threed-canvas" />

        <div className="threed-content-overlay">
          <div className="threed-badge">3D INTERACTIVE SHOPPING</div>
          <h2 className="threed-title">EXPERIENCE PAPERLY IN 3D</h2>
          <p className="threed-subtitle">
            Immersive 3D styling, 10XL inclusive sizing, live AR recommendations & instant filter search.
          </p>

          <div className="threed-action-group">
            <button
              type="button"
              className="threed-btn primary-3d-btn"
              onClick={handleLaunch3DIntro}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              REPLAY 3D INTRO
            </button>

            <button
              type="button"
              className="threed-btn secondary-3d-btn"
              onClick={() => navigate('/products')}
            >
              EXPLORE 60+ PRODUCTS
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
