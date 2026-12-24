export function availabilityLabel(availableFrom?: string | null): string {
  const value = availableFrom?.trim() || 'Inmediata'
  if (!value || /^inmediata$/i.test(value) || /^disponible ahora$/i.test(value)) {
    return 'Disponible ahora'
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1))
    const today = new Date()
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
    if (date.getTime() <= todayUtc) return 'Disponible ahora'
    const formatted = new Intl.DateTimeFormat('es-MX', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date)
    return `Disponible desde ${formatted.replace('.', '')}`
  }

  return value.toLowerCase().startsWith('disponible') ? value : `Disponible desde ${value}`
}
