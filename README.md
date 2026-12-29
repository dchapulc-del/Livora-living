# Livora Living

Departamentos en Ciudad de México. Contratos estándar de 1 año, con un proceso de renta directo y transparente.

## Desarrollo

```bash
npm install
npm run dev
```

Las rutas `/api` corren en Vercel. Para probar el panel y la analítica en local, levanta también `npx tsx scripts/local-api.mjs`; Vite reenvía `/api` a ese servidor.

## Build

```bash
npm run build
npm run preview
```

El catálogo usa los 9 hogares reales de Toreo, Bucareli y Los Pinos, con precios mensuales en MXN.

## Panel del propietario

El acceso privado está en `/admin`. En Vercel deben existir:

- `BLOB_READ_WRITE_TOKEN`
- `ADMIN_SESSION_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH` con formato `scrypt:<saltHex>:<hashHex>`

Las solicitudes del formulario se guardan cifradas, cada una en su propio archivo dentro de Vercel Blob. `ADMIN_SESSION_SECRET` también se usa para derivar la clave de cifrado; no la cambies sin un plan de migración.

El sitio registra de forma automática el origen de cada lead (UTM, referrer y página de entrada) durante la sesión, sin pedir datos extra al visitante. En `/admin` → Leads aparece como **Origen**.

También incluye analítica nativa, sin servicios de pago. En `/admin` → Analítica ves visitas, clics a WhatsApp, descargas de ficha, leads, propiedades más vistas y origen del tráfico. En producción el sitio ya no escribe cada evento en Vercel Blob: esas escrituras (`put`) cuentan como Advanced Operations y el plan Hobby solo incluye 2,000 al mes. El panel sigue leyendo el historial ya guardado y el conteo de leads. En local, sin Blob, los eventos se siguen guardando en `.data`. En Marca y Sitio puedes agregar de forma opcional un Measurement ID de Google Analytics 4 (`G-XXXXXXXXXX`) o un Meta Pixel numérico; si quedan vacíos, no se carga ningún script externo.

Para avisar por correo cuando entra un lead, configura `RESEND_API_KEY`. El destinatario sale de `LEAD_NOTIFICATION_EMAIL`, del correo del sitio o de `ADMIN_EMAIL`. El remitente se puede cambiar con `LEAD_FROM_EMAIL`.

Para avisos instantáneos, configura `LEAD_WEBHOOK_URL`. Si también existe `LEAD_WEBHOOK_SECRET`, el cuerpo se firma con HMAC-SHA256 en el header `X-Livora-Signature` con formato `t=<unix>,v1=<hex>`.
