import { useState } from 'react'
import { sanitizeMediaUrl } from '../lib/safeUrl'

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

  const safeSrc = sanitizeMediaUrl(src) || PLACEHOLDER
  const safeFallback = sanitizeMediaUrl(fallback)
  const stage = status?.src === src ? status.stage : 'local'
  const current =
    stage === 'fallback' && safeFallback ? safeFallback : stage === 'placeholder' ? PLACEHOLDER : safeSrc

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => {
        if (stage === 'local' && safeFallback) {
          setStatus({ src, stage: 'fallback' })
          return
        }
        setStatus({ src, stage: 'placeholder' })
      }}
    />
  )
}
