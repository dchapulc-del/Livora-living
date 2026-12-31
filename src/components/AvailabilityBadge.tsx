import { useLanguage } from '../i18n/useLanguage'
import { availabilityLabel } from '../lib/availability'

export function AvailabilityBadge({ availableFrom }: { availableFrom?: string | null }) {
  const { locale } = useLanguage()
  return (
    <p className="inline-flex border border-line px-2.5 py-1 text-[11px] tracking-[0.04em] text-ink">
      {availabilityLabel(availableFrom, locale)}
    </p>
  )
}
