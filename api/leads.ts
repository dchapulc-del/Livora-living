import type { VercelRequest, VercelResponse } from '@vercel/node'
import { sendLeadNotification } from './_lib/email.js'
import { appendLead, isSpamSubmission, validateLeadInput, type LeadInput } from './_lib/leads.js'
import { isInvalidJsonError, methodNotAllowed, noStore, readJsonBody } from './_lib/http.js'
import { clientIp, rateLimited } from './_lib/rateLimit.js'
import { sendLeadWebhook } from './_lib/webhook.js'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '32kb',
    },
  },
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return
  }

  noStore(res)

  if (rateLimited('leads', clientIp(req), 8, 10 * 60_000)) {
    res.status(429).json({ error: 'Demasiadas solicitudes. Espera unos minutos e inténtalo de nuevo.' })
    return
  }

  try {
    const body = readJsonBody<LeadInput>(req, 32_768)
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
    if (isInvalidJsonError(error)) {
      res.status(400).json({ error: 'JSON inválido.' })
      return
    }
    res.status(500).json({ error: 'No se pudo guardar tu solicitud.' })
  }
}
