import React from 'react'

export default function AnimatedDeliveryVehicle({ status = 'Shipped', progressPercent = 50 }) {
  const isCancelled = status === 'Cancelled'
  const isDelivered = status === 'Delivered'
  const isOutForDelivery = status === 'Out for Delivery'
  const isShipped = status === 'Shipped'

  return (
    <div className={`delivery-stage-3d ${isCancelled ? 'cancelled' : ''}`}>
      {/* Background Atmosphere & Road */}
      <div className="delivery-sky-glow"></div>
      <div className="delivery-road-platform">
        {!isCancelled && !isDelivered && <div className="road-dashed-lines"></div>}
      </div>

      {/* Floating Speed Particles */}
      {!isCancelled && !isDelivered && (
        <>
          <div className="speed-particle s1"></div>
          <div className="speed-particle s2"></div>
          <div className="speed-particle s3"></div>
        </>
      )}

      {/* 3D Delivery Vehicle Stage */}
      <div className="delivery-vehicle-container" style={{ left: `${Math.max(8, Math.min(progressPercent, 88))}%` }}>
        {/* Speech / Status Bubble */}
        <div className="vehicle-speech-bubble">
          {isCancelled ? (
            <span>❌ Order Cancelled (Refunded)</span>
          ) : isDelivered ? (
            <span>🎉 Package Delivered Successfully!</span>
          ) : isOutForDelivery ? (
            <span>📍 Driver is in your neighborhood!</span>
          ) : isShipped ? (
            <span>🚚 Express Air Cargo In Transit!</span>
          ) : (
            <span>⚡ Order being packed at warehouse...</span>
          )}
        </div>

        {/* 3D SVG Delivery Van / Drone */}
        <svg
          width="130"
          height="80"
          viewBox="0 0 160 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`vehicle-svg ${isCancelled ? 'stopped' : isDelivered ? 'arrived' : 'driving'}`}
        >
          <defs>
            <linearGradient id="vanBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f7aff" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="vanCabinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="goldPackage" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="vanShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="6" stdDeviation="4" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Shadow under truck */}
          <ellipse cx="80" cy="86" rx="65" ry="7" fill="rgba(0,0,0,0.25)" />

          <g filter="url(#vanShadow)">
            {/* Main Cargo Body */}
            <rect x="15" y="25" width="90" height="48" rx="8" fill="url(#vanBodyGrad)" />

            {/* Accent Stripes on Cargo */}
            <rect x="25" y="42" width="70" height="6" rx="3" fill="#ffffff" opacity="0.3" />
            <path d="M25 54 L85 54" stroke="#ffffff" strokeWidth="3" strokeDasharray="6 4" opacity="0.4" />

            {/* Express Parcel Icon on Side */}
            <rect x="42" y="32" width="16" height="14" rx="3" fill="url(#goldPackage)" />
            <path d="M42 39 L58 39" stroke="#ffffff" strokeWidth="2" />

            {/* Front Cabin */}
            <path d="M105 38 L128 38 C135 38 142 45 142 54 L142 73 L105 73 Z" fill="url(#vanCabinGrad)" />

            {/* Cabin Windshield Window */}
            <path d="M110 42 L125 42 C129 42 133 46 134 52 L110 52 Z" fill="#93c5fd" opacity="0.85" />

            {/* Headlight Beam */}
            {!isCancelled && (
              <polygon points="142,58 160,50 160,75 142,66" fill="#fef08a" opacity="0.6" />
            )}

            {/* Bumper */}
            <rect x="138" y="68" width="8" height="6" rx="2" fill="#64748b" />
          </g>

          {/* Wheels with rotation keyframe */}
          <g className={`wheel-group ${isCancelled || isDelivered ? 'stopped' : 'spinning'}`}>
            {/* Back Wheel */}
            <circle cx="45" cy="74" r="13" fill="#0f172a" stroke="#cbd5e1" strokeWidth="3" />
            <circle cx="45" cy="74" r="5" fill="#ffffff" />
            <line x1="45" y1="61" x2="45" y2="87" stroke="#64748b" strokeWidth="2" />
            <line x1="32" y1="74" x2="58" y2="74" stroke="#64748b" strokeWidth="2" />

            {/* Front Wheel */}
            <circle cx="118" cy="74" r="13" fill="#0f172a" stroke="#cbd5e1" strokeWidth="3" />
            <circle cx="118" cy="74" r="5" fill="#ffffff" />
            <line x1="118" y1="61" x2="118" y2="87" stroke="#64748b" strokeWidth="2" />
            <line x1="105" y1="74" x2="131" y2="74" stroke="#64748b" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </div>
  )
}
