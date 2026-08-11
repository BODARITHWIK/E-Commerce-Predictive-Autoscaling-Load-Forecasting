import React, { useState, useEffect } from 'react'

export default function AnimatedCharacter({ 
  isPasswordFocused = false, 
  isTyping = false, 
  loginRole = 'user',
  emailValue = '',
  isSubmitting = false
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window
      // Normalize mouse offset between -10 and 10
      const x = ((e.clientX / innerWidth) - 0.5) * 16
      const y = ((e.clientY / innerHeight) - 0.5) * 16
      setMousePos({ x, y })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Calculate eye pupil shift based on typing or mouse position
  const eyeShiftX = isPasswordFocused ? 0 : Math.min(Math.max((emailValue.length * 0.8) - 8, -6), 6) + (mousePos.x * 0.3)
  const eyeShiftY = isPasswordFocused ? 0 : (mousePos.y * 0.3)

  return (
    <div className={`character-stage ${loginRole === 'admin' ? 'admin-theme' : ''}`}>
      {/* Background Stage Lights & Aura */}
      <div className="stage-glow"></div>
      <div className="stage-platform"></div>

      {/* Floating Elements */}
      <div className="floating-particle p1"></div>
      <div className="floating-particle p2"></div>
      <div className="floating-particle p3"></div>

      {/* 3D Character Container */}
      <div className={`character-wrapper ${isSubmitting ? 'success-jump' : ''}`}>
        
        {/* Admin Badge / Crown */}
        {loginRole === 'admin' && (
          <div className="admin-crown-badge">
            👑 <span>ADMIN</span>
          </div>
        )}

        <svg
          width="180"
          height="220"
          viewBox="0 0 200 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="character-svg"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffdbac" />
              <stop offset="100%" stopColor="#f1c27d" />
            </linearGradient>
            <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e5a044" />
              <stop offset="100%" stopColor="#b87322" />
            </linearGradient>
            <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2c3e50" />
              <stop offset="100%" stopColor="#1a252f" />
            </linearGradient>
            <linearGradient id="adminSuitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4a154b" />
              <stop offset="100%" stopColor="#210726" />
            </linearGradient>
            <linearGradient id="tieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e74c3c" />
              <stop offset="100%" stopColor="#c0392b" />
            </linearGradient>
            <linearGradient id="briefcaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8e44ad" />
              <stop offset="100%" stopColor="#5e2a75" />
            </linearGradient>
            <linearGradient id="leatherGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a0522d" />
              <stop offset="100%" stopColor="#663399" />
            </linearGradient>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="6" stdDeviation="4" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Shadow beneath character */}
          <ellipse cx="90" cy="225" rx="55" ry="8" fill="rgba(0,0,0,0.18)" />

          {/* Body / Suit */}
          <g filter="url(#shadow)">
            {/* Pants / Legs */}
            <rect x="72" y="165" width="16" height="50" rx="6" fill="#1c2833" />
            <rect x="92" y="165" width="16" height="50" rx="6" fill="#1c2833" />

            {/* Shoes */}
            <path d="M68 212 C68 208 86 208 88 215 L88 218 L68 218 Z" fill="#0d1117" />
            <path d="M92 212 C92 208 110 208 112 215 L112 218 L92 218 Z" fill="#0d1117" />

            {/* Jacket Body */}
            <path
              d="M50 115 C50 95 130 95 130 115 L125 170 C125 174 120 176 115 176 L65 176 C60 176 55 174 55 170 Z"
              fill={loginRole === 'admin' ? 'url(#adminSuitGrad)' : 'url(#suitGrad)'}
            />

            {/* White Shirt V-Shape */}
            <polygon points="82,98 98,98 90,135" fill="#ffffff" />

            {/* Tie */}
            <polygon points="87,98 93,98 95,130 90,140 85,130" fill="url(#tieGrad)" />

            {/* Jacket Lapels */}
            <path d="M52 100 L80 135 L70 135 Z" fill="#1a252f" opacity="0.4" />
            <path d="M128 100 L100 135 L110 135 Z" fill="#1a252f" opacity="0.4" />
          </g>

          {/* Briefcase standing next to character */}
          <g filter="url(#shadow)" className="briefcase-group">
            {/* Handle */}
            <path d="M142 165 C142 160 158 160 158 165" stroke="#d4af37" strokeWidth="3" fill="none" />
            {/* Case Box */}
            <rect x="132" y="168" width="36" height="28" rx="4" fill="#6d3c16" />
            <rect x="132" y="178" width="36" height="3" fill="#4a280e" />
            {/* Gold Latches */}
            <rect x="140" y="176" width="4" height="6" rx="1" fill="#ffd700" />
            <rect x="156" y="176" width="4" height="6" rx="1" fill="#ffd700" />
          </g>

          {/* Head & Neck */}
          <g filter="url(#shadow)">
            {/* Neck */}
            <rect x="83" y="85" width="14" height="18" fill="url(#skinGrad)" rx="3" />

            {/* Head */}
            <rect x="68" y="40" width="44" height="52" rx="20" fill="url(#skinGrad)" />

            {/* Hair */}
            <path
              d="M66 52 C64 35 78 26 90 26 C105 26 116 35 114 52 C110 42 100 34 90 34 C80 34 70 42 66 52 Z"
              fill="url(#hairGrad)"
            />
            {/* Side Hair / Quiff */}
            <path d="M66 48 C68 40 76 34 85 32 C78 36 72 42 70 50 Z" fill="#f39c12" />

            {/* Ears */}
            <circle cx="67" cy="65" r="5" fill="url(#skinGrad)" />
            <circle cx="113" cy="65" r="5" fill="url(#skinGrad)" />

            {/* Beard / Stubble */}
            <path d="M72 72 C72 88 108 88 108 72 C108 84 72 84 72 72 Z" fill="#b87322" opacity="0.35" />

            {/* Nose */}
            <path d="M89 63 Q90 67 92 67" stroke="#d39e62" strokeWidth="2" strokeLinecap="round" fill="none" />

            {/* Mouth */}
            {isSubmitting ? (
              /* Big Smile */
              <path d="M82 74 Q90 84 98 74" stroke="#4a2511" strokeWidth="2.5" fill="#e74c3c" strokeLinecap="round" />
            ) : isPasswordFocused ? (
              /* Surprised 'O' Mouth */
              <circle cx="90" cy="74" r="3.5" fill="#4a2511" />
            ) : (
              /* Friendly Smile */
              <path d="M84 74 Q90 79 96 74" stroke="#4a2511" strokeWidth="2" strokeLinecap="round" fill="none" />
            )}

            {/* EYES */}
            {!isPasswordFocused ? (
              <g className="eyes-open">
                {/* Left Eye Whites */}
                <ellipse cx="80" cy="58" rx="6" ry="6.5" fill="#ffffff" />
                {/* Right Eye Whites */}
                <ellipse cx="100" cy="58" rx="6" ry="6.5" fill="#ffffff" />

                {/* Left Pupil */}
                <circle
                  cx={80 + eyeShiftX}
                  cy={58 + eyeShiftY}
                  r="3"
                  fill="#2c3e50"
                />
                <circle cx={80 + eyeShiftX + 1} cy={58 + eyeShiftY - 1} r="1" fill="#ffffff" />

                {/* Right Pupil */}
                <circle
                  cx={100 + eyeShiftX}
                  cy={58 + eyeShiftY}
                  r="3"
                  fill="#2c3e50"
                />
                <circle cx={100 + eyeShiftX + 1} cy={58 + eyeShiftY - 1} r="1" fill="#ffffff" />

                {/* Eyebrows */}
                <path d="M74 49 Q80 47 86 50" stroke="#7f4f24" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M94 50 Q100 47 106 49" stroke="#7f4f24" strokeWidth="2" strokeLinecap="round" fill="none" />
              </g>
            ) : (
              /* Peeking / Closed Eyes when typing password */
              <g className="eyes-closed">
                <path d="M75 58 Q80 63 85 58" stroke="#4a2511" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M95 58 Q100 63 105 58" stroke="#4a2511" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>

          {/* ARMS & HANDS */}
          {isPasswordFocused ? (
            /* Hands covering eyes! */
            <g className="hands-covering-eyes" filter="url(#shadow)">
              {/* Left Arm up */}
              <path d="M52 115 C45 90 65 65 76 62" stroke="url(#suitGrad)" strokeWidth="12" strokeLinecap="round" fill="none" />
              {/* Left Hand over left eye */}
              <circle cx="78" cy="58" r="9" fill="url(#skinGrad)" />

              {/* Right Arm up */}
              <path d="M128 115 C135 90 115 65 104 62" stroke="url(#suitGrad)" strokeWidth="12" strokeLinecap="round" fill="none" />
              {/* Right Hand over right eye */}
              <circle cx="102" cy="58" r="9" fill="url(#skinGrad)" />
            </g>
          ) : (
            /* Normal Standing Arms */
            <g className="arms-normal">
              {/* Left Arm hanging */}
              <path d="M52 110 L44 150" stroke={loginRole === 'admin' ? '#4a154b' : '#2c3e50'} strokeWidth="12" strokeLinecap="round" />
              <circle cx="43" cy="154" r="6" fill="url(#skinGrad)" />

              {/* Right Arm slightly bent */}
              <path d="M128 110 L138 148" stroke={loginRole === 'admin' ? '#4a154b' : '#2c3e50'} strokeWidth="12" strokeLinecap="round" />
              <circle cx="139" cy="152" r="6" fill="url(#skinGrad)" />
            </g>
          )}
        </svg>

        {/* Status Bubble */}
        <div className="character-speech-bubble">
          {isSubmitting ? (
            <span>🚀 Authenticating...</span>
          ) : isPasswordFocused ? (
            <span>🙈 I won't look at your password!</span>
          ) : isTyping ? (
            <span>✍️ Typing credentials...</span>
          ) : loginRole === 'admin' ? (
            <span>🛡️ Administrator Portal Access</span>
          ) : (
            <span>👋 Welcome back! Ready to shop?</span>
          )}
        </div>
      </div>
    </div>
  )
}
