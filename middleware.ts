import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Buscamos la cookie que guardamos en el login
  const token = request.cookies.get('buhos_token')?.value;

  // Si el usuario intenta entrar a /dashboard sin token, lo pateamos al login
  if (request.nextUrl.pathname.startsWith('/dashboard') && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Si el usuario ya está logueado e intenta entrar al login, lo mandamos al dashboard
  if ((request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/register') && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Aquí definimos en qué rutas debe ejecutarse este middleware
export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
};