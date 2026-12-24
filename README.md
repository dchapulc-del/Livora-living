# Livora Living

Departamentos en Ciudad de México. Contratos estándar de 1 año, con un proceso de renta directo y transparente.

## Desarrollo

```bash
npm install
npm run dev
```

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
