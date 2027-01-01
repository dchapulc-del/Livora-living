// Inventario de fotos locales de Gran Ciudad Chapultepec al momento del build.
// El catálogo usa /images/listings/gran-ciudad-chapultepec/<archivo> solo si el
// archivo existe en public/. Si falta, la ficha queda sin esa foto y el sitio
// muestra /images/placeholder.svg.
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PHOTO_DIR = path.join(ROOT, 'public/images/listings/gran-ciudad-chapultepec')
const OUT_FILE = path.join(ROOT, 'api/_lib/granCiudadLocalPhotos.json')

const files = existsSync(PHOTO_DIR)
  ? readdirSync(PHOTO_DIR)
      .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
      .sort()
  : []

writeFileSync(OUT_FILE, `${JSON.stringify({ files }, null, 2)}\n`)
console.log(`Fotos locales de Gran Ciudad: ${files.length}`)
