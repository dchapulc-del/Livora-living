import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { captureLeadAttribution } from '../lib/leadAttribution'

export function LeadAttribution() {
  const location = useLocation()

  useEffect(() => {
    captureLeadAttribution()
  }, [location.pathname, location.search])

  return null
}
