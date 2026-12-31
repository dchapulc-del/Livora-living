export function availabilityLabel(availableFrom?: string | null, locale: 'es' | 'en' = 'es'): string {
  const value = availableFrom?.trim() || 'Inmediata'
  const nowLabel = locale === 'en' ? 'Available now' : 'Disponible ahora'
  const fromLabel = locale === 'en' ? 'Available from' : 'Disponible desde'
  if (!value || /^inmediata$/i.test(value) || /^disponible ahora$/i.test(value) || /^available now$/i.test(value)) {
    return nowLabel
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1))
    const today = new Date()
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
    if (date.getTime() <= todayUtc) return nowLabel
    const formatted = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-MX', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date)
    return `${fromLabel} ${formatted.replace('.', '')}`
  }

  if (value.toLowerCase().startsWith('disponible') || value.toLowerCase().startsWith('available')) return value
  return `${fromLabel} ${value}`
}
