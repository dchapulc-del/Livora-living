import { useState } from 'react'

type SafeImageProps = {
  src: string
  fallback?: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
}

const PLACEHOLDER = '/images/placeholder.svg'

export function SafeImage({ src, fallback, alt, className, loading = 'lazy' }: SafeImageProps) {
  const [status, setStatus] = useState<{ src: string; stage: 'fallback' | 'placeholder' } | null>(
    null,
  )

  const stage = status?.src === src ? status.stage : 'local'
  const current =
    stage === 'fallback' && fallback ? fallback : stage === 'placeholder' ? PLACEHOLDER : src

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => {
        if (stage === 'local' && fallback) {
          setStatus({ src, stage: 'fallback' })
          return
        }
        setStatus({ src, stage: 'placeholder' })
      }}
    />
  )
}
