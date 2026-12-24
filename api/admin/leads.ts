import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth, storageConfigured } from '../_lib/auth.js'
import { emailAlertsConfigured } from '../_lib/email.js'
import { deleteLeadById, isLeadStatus, readLeads, updateLeadStatus, type LeadStatus } from '../_lib/leads.js'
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
        emailAlertsConfigured: emailAlertsConfigured(),
      })
      return
    }

    const body = readJsonBody<LeadBody>(req)
    const id = (body.id || queryId(req)).trim()
    if (!id) {
      res.status(400).json({ error: 'Falta el identificador de la solicitud.' })
      return
    }

    if (req.method === 'PATCH') {
      if (!isLeadStatus(body.status)) {
        res.status(400).json({ error: 'Elige un estatus válido.' })
        return
      }
      const status: LeadStatus = body.status
      try {
        const saved = await updateLeadStatus(id, status)
        const lead = saved.find((item) => item.id === id)
        res.status(200).json({
          lead,
          leads: saved,
          newCount: saved.filter((item) => item.status === 'nuevo').length,
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No se pudo actualizar la solicitud.'
        if (message === 'No encontramos esa solicitud.') {
          res.status(404).json({ error: message })
          return
        }
        throw error
      }
      return
    }

    try {
      const saved = await deleteLeadById(id)
      res.status(200).json({
        leads: saved,
        newCount: saved.filter((item) => item.status === 'nuevo').length,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo eliminar la solicitud.'
      if (message === 'No encontramos esa solicitud.') {
        res.status(404).json({ error: message })
        return
      }
      throw error
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudieron actualizar las solicitudes.'
    res.status(500).json({ error: message })
  }
}
