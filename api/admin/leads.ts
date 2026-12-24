import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth, storageConfigured } from '../_lib/auth.js'
import { isLeadStatus, readLeads, writeLeads, type LeadStatus } from '../_lib/leads.js'
import { methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'

type LeadBody = {
  id?: string
  status?: string
}

function queryId(req: VercelRequest): string {
  const value = req.query.id
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res)

  if (req.method !== 'GET' && req.method !== 'PATCH' && req.method !== 'DELETE') {
    methodNotAllowed(res, ['GET', 'PATCH', 'DELETE'])
    return
  }

  if (!requireAuth(req, res)) return

  try {
    if (req.method === 'GET') {
      const leads = await readLeads()
      res.status(200).json({
        leads,
        newCount: leads.filter((lead) => lead.status === 'nuevo').length,
        storageConfigured: storageConfigured(),
      })
      return
    }

    const body = readJsonBody<LeadBody>(req)
    const id = (body.id || queryId(req)).trim()
    if (!id) {
      res.status(400).json({ error: 'Falta el identificador de la solicitud.' })
      return
    }

    const leads = await readLeads()
    const index = leads.findIndex((lead) => lead.id === id)
    if (index === -1) {
      res.status(404).json({ error: 'No encontramos esa solicitud.' })
      return
    }

    if (req.method === 'PATCH') {
      if (!isLeadStatus(body.status)) {
        res.status(400).json({ error: 'Elige un estatus válido.' })
        return
      }
      const status: LeadStatus = body.status
      leads[index] = { ...leads[index], status }
      const saved = await writeLeads(leads)
      const lead = saved.find((item) => item.id === id) ?? leads[index]
      res.status(200).json({
        lead,
        leads: saved,
        newCount: saved.filter((item) => item.status === 'nuevo').length,
      })
      return
    }

    const next = leads.filter((lead) => lead.id !== id)
    const saved = await writeLeads(next)
    res.status(200).json({
      leads: saved,
      newCount: saved.filter((item) => item.status === 'nuevo').length,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudieron actualizar las solicitudes.'
    res.status(500).json({ error: message })
  }
}
