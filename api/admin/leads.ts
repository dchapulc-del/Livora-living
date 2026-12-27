import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleAdminAnalyticsSummary, isAnalyticsSummaryRequest } from '../_lib/analyticsHttp.js'
import { requireAuth } from '../_lib/auth.js'
import { emailAlertsConfigured } from '../_lib/email.js'
import {
  createManualLead,
  deleteLeadById,
  isLeadStatus,
  normalizeFollowUpDate,
  leadStorageConfigured,
  readLeads,
  updateLead,
  validateAdminLeadInput,
  type AdminLeadInput,
  type LeadStatus,
} from '../_lib/leads.js'
import { isInvalidJsonError, methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'
import { webhookAlertsConfigured } from '../_lib/webhook.js'

type LeadBody = AdminLeadInput & {
  id?: string
  status?: string
  notas?: unknown
  fechaSeguimiento?: unknown
}

function queryId(req: VercelRequest): string {
  const value = req.query.id
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res)

  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'PATCH' && req.method !== 'DELETE') {
    methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE'])
    return
  }

  if (!requireAuth(req, res)) return

  try {
    if (req.method === 'GET' && isAnalyticsSummaryRequest(req)) {
      await handleAdminAnalyticsSummary(req, res)
      return
    }

    if (req.method === 'GET') {
      const leads = await readLeads()
      res.status(200).json({
        leads,
        newCount: leads.filter((lead) => lead.status === 'nuevo').length,
        storageConfigured: leadStorageConfigured(),
        emailAlertsConfigured: emailAlertsConfigured(),
        webhookAlertsConfigured: webhookAlertsConfigured(),
      })
      return
    }

    const body = readJsonBody<LeadBody>(req)

    if (req.method === 'POST') {
      const parsed = validateAdminLeadInput(body)
      if (!parsed.lead) {
        res.status(400).json({ error: parsed.error || 'Revisa los datos del lead.' })
        return
      }

      try {
        const lead = await createManualLead(body)
        const leads = await readLeads()
        res.status(201).json({
          lead,
          leads,
          newCount: leads.filter((item) => item.status === 'nuevo').length,
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No se pudo guardar el lead.'
        if (message === 'El almacenamiento de Vercel Blob no está configurado.') {
          res.status(500).json({ error: message })
          return
        }
        throw error
      }
      return
    }

    const id = (body.id || queryId(req)).trim()
    if (!id) {
      res.status(400).json({ error: 'Falta el identificador de la solicitud.' })
      return
    }

    if (req.method === 'PATCH') {
      const hasStatus = body.status !== undefined
      const hasNotes = body.notas !== undefined
      const hasFollowUp = body.fechaSeguimiento !== undefined
      if (!hasStatus && !hasNotes && !hasFollowUp) {
        res.status(400).json({ error: 'No hay cambios para guardar.' })
        return
      }
      if (hasStatus && !isLeadStatus(body.status)) {
        res.status(400).json({ error: 'Elige un estatus válido.' })
        return
      }
      if (hasFollowUp && normalizeFollowUpDate(body.fechaSeguimiento) === null) {
        res.status(400).json({ error: 'Usa una fecha de seguimiento válida.' })
        return
      }

      try {
        const saved = await updateLead(id, {
          status: hasStatus ? (body.status as LeadStatus) : undefined,
          notas: hasNotes ? String(body.notas ?? '') : undefined,
          fechaSeguimiento: hasFollowUp ? String(body.fechaSeguimiento ?? '') : undefined,
        })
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
    if (isInvalidJsonError(error)) {
      res.status(400).json({ error: 'JSON inválido.' })
      return
    }
    res.status(500).json({
      error: req.method === 'POST' ? 'No se pudo guardar el lead.' : 'No se pudieron actualizar las solicitudes.',
    })
  }
}
