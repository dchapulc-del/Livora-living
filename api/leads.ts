import type { VercelRequest, VercelResponse } from '@vercel/node'
import { sendLeadNotification } from './_lib/email.js'
import { appendLead, isSpamSubmission, validateLeadInput, type LeadInput } from './_lib/leads.js'
import { methodNotAllowed, noStore, readJsonBody } from './_lib/http.js'
import { sendLeadWebhook } from './_lib/webhook.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return
  }

  noStore(res)

  try {
    const body = readJsonBody<LeadInput>(req)
    if (isSpamSubmission(body)) {
      res.status(201).json({ ok: true })
      return
    }

    const parsed = validateLeadInput(body)
    if (!parsed.lead) {
      res.status(400).json({ error: parsed.error || 'Revisa los datos de tu solicitud.' })
      return
    }

    const lead = await appendLead(body)
    try {
      await sendLeadNotification(lead, req)
    } catch {
      // El lead ya quedó guardado; el aviso por correo no debe bloquear la solicitud.
    }
    try {
      await sendLeadWebhook(lead)
    } catch {
      // El lead ya quedó guardado; el webhook no debe bloquear ni fallar la solicitud.
    }
    res.status(201).json({
      ok: true,
      lead: {
        id: lead.id,
        createdAt: lead.createdAt,
        status: lead.status,
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar tu solicitud.'
    res.status(500).json({ error: message })
  }
}
