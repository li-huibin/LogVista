function Logo({ className = '', size = 'default', showText = false, text = 'LogVista' }) {
  const sizeClasses = {
    mini: 'w-5 h-5',
    small: 'w-7 h-7',
    default: 'w-10 h-10',
    large: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={sizeClasses[size]}>
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <linearGradient id="logoGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <filter id="glow1">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glow2">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          <circle cx="32" cy="32" r="28" fill="#0f172a" />
          
          <path 
            d="M18 46 L18 18 L30 18 L38 32 L30 46 Z" 
            fill="url(#logoGradient)" 
            filter="url(#glow1)"
          />
          
          <path 
            d="M46 46 L46 18 L54 18 L54 32 L46 32" 
            fill="url(#logoGradient2)" 
            filter="url(#glow2)"
          />
          <path 
            d="M46 46 L46 38 L54 38 L54 46" 
            fill="url(#logoGradient2)" 
            filter="url(#glow2)"
          />
          
          <circle cx="32" cy="32" r="4" fill="white" opacity="0.9" />
          <circle cx="32" cy="32" r="2" fill="#0f172a" />
          
          <line x1="32" y1="8" x2="32" y2="14" stroke="url(#logoGradient)" strokeWidth="1" opacity="0.5" />
          <line x1="32" y1="50" x2="32" y2="56" stroke="url(#logoGradient)" strokeWidth="1" opacity="0.5" />
          <line x1="8" y1="32" x2="14" y2="32" stroke="url(#logoGradient)" strokeWidth="1" opacity="0.5" />
          <line x1="50" y1="32" x2="56" y2="32" stroke="url(#logoGradient)" strokeWidth="1" opacity="0.5" />
        </svg>
      </div>
      
      {showText && (
        <span className="text-6xl font-bold bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 bg-clip-text text-transparent">
          {text}
        </span>
      )}
    </div>
  )
}

export default Logo
