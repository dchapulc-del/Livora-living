import { rewrite } from '@vercel/functions'

export const config = {
  matcher: ['/', '/index.html'],
}

export default function middleware(request: Request) {
  const incoming = new URL(request.url)
  const destination = new URL('/api/page', incoming.origin)
  incoming.searchParams.forEach((value, key) => {
    destination.searchParams.append(key, value)
  })
  destination.searchParams.set('pathname', '/')
  return rewrite(destination)
}
