interface TechGlyphProps {
  name: string
  className?: string
}

export function TechGlyph({ name, className = 'h-5 w-5' }: TechGlyphProps) {
  const key = name.toLowerCase()

  if (key === 'html') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M8 8h8l-.4 4H9l.3 3 2.7 1 2.7-1 .2-2" />
      </svg>
    )
  }

  if (key === 'css') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" fill="currentColor" fillOpacity="0.14" />
        <path d="M8.5 8h7l-6 4h6l-.4 3.5-3.1 1-3.1-1" />
      </svg>
    )
  }

  if (key === 'javascript') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2.5" fill="currentColor" fillOpacity="0.14" />
        <path d="M10.5 11v5a2 2 0 0 1-2 2h-.5" />
        <path d="M17.5 12.2c0-.9-.7-1.4-1.7-1.4-1 0-1.7.5-1.7 1.3 0 .9.7 1.2 1.8 1.5 1.1.3 1.8.7 1.8 1.7 0 1-.8 1.7-2 1.7-1.1 0-1.9-.5-2.2-1.3" />
      </svg>
    )
  }

  if (key === 'react') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
      </svg>
    )
  }

  if (key === 'tailwind css') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.47 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.47 12 7 12Z" />
      </svg>
    )
  }

  if (key === 'laravel') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M4 7.5 8 5l4 2.5v5l4-2.5 4 2.5v4.5l-8 4.5-8-4.5V7.5Z" />
        <path d="m4 7.5 4 2.5 4-2.5M8 10v9M16 10l4 2.5" />
      </svg>
    )
  }

  if (key === 'php') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10" ry="6" />
        <path d="M6.5 14v-4h1.8a1.2 1.2 0 0 1 0 2.4H6.5M11 9v5M11 11.2h2.2V14M15.5 14v-4h1.8a1.2 1.2 0 0 1 0 2.4h-1.8" />
      </svg>
    )
  }

  if (key === 'rest api') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={className} aria-hidden="true">
        <path d="M8 7H6a2 2 0 0 0-2 2v1.5a1.5 1.5 0 0 1-1.5 1.5A1.5 1.5 0 0 1 4 13.5V15a2 2 0 0 0 2 2h2" />
        <path d="M16 7h2a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0-1.5 1.5V15a2 2 0 0 1-2 2h-2" />
        <circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (key === 'mysql') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="2.8" />
        <path d="M5 6.5v5.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6.5" />
        <path d="M5 12v5.5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V12" />
      </svg>
    )
  }

  if (key === 'python') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={className} aria-hidden="true">
        <path d="M12 3c-3 0-4.2 1.2-4.2 3v2.5h4.4v1H6.5C4.5 9.5 3.5 11 3.5 13s1 3.5 3 3.5h1.3v-2.2c0-1.7 1.4-2.8 3.2-2.8h4c1.3 0 2.2-1 2.2-2.3V6c0-1.8-1.4-3-5.2-3Z" />
        <path d="M12 21c3 0 4.2-1.2 4.2-3v-2.5h-4.4v-1h5.7c2 0 3-1.5 3-3.5s-1-3.5-3-3.5h-1.3v2.2c0 1.7-1.4 2.8-3.2 2.8H9c-1.3 0-2.2 1-2.2 2.3V18c0 1.8 1.4 3 5.2 3Z" />
      </svg>
    )
  }

  if (key === 'data analytics') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={className} aria-hidden="true">
        <path d="M4 19h16" />
        <path d="M7 16v-5M12 16V8M17 16V5" />
      </svg>
    )
  }

  if (key === 'computer vision') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
        <path d="M5.5 12s2.7-4 6.5-4 6.5 4 6.5 4-2.7 4-6.5 4-6.5-4-6.5-4Z" />
        <circle cx="12" cy="12" r="1.7" />
      </svg>
    )
  }

  if (key === 'yolo') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="1.5" strokeDasharray="3 2" />
        <rect x="8" y="8" width="8" height="8" rx="1" />
        <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }

  if (key === 'arduino') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <path d="M8.5 15.5a3.5 3.5 0 1 1 2.5-5.9l2 2.8a3.5 3.5 0 1 1-2.5 5.9l-2-2.8Z" />
        <path d="M7.5 12h2M14.5 12h2M15.5 11v2" />
      </svg>
    )
  }

  if (key === 'embedded systems') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <path d="M9 4v3M15 4v3M9 17v3M15 17v3M4 9h3M4 15h3M17 9h3M17 15h3" />
      </svg>
    )
  }

  if (key === 'sensors') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        <path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8" />
      </svg>
    )
  }

  if (key === 'robotics') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="5" y="7" width="14" height="11" rx="2.5" />
        <path d="M12 7V4M9 12h.01M15 12h.01M9 15.5h6" />
      </svg>
    )
  }

  // Automation
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5" />
      <path d="M20 4v4.5h-4.5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5" />
      <path d="M4 20v-4.5h4.5" />
    </svg>
  )
}
