import { rewrite } from '@vercel/functions'

export const config = {
  matcher: ['/', '/index.html'],
}

export default function middleware(request: Request) {
  const destination = new URL('/api/page', request.url)
  destination.searchParams.set('pathname', '/')
  return rewrite(destination)
}
