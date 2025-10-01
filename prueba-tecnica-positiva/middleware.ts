import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from 'jsonwebtoken';

const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";

export function middleware(req: NextRequest) {
  // Leemos cookies
  const accessToken = req.cookies.get("accessToken")?.value;

  // Rutas protegidas
  const protectedRoutes = ["/dashboard", "/me"];

  // Si intenta acceder a una ruta protegida sin token → redirigir al login
  if (protectedRoutes.some((path) => req.nextUrl.pathname.startsWith(path))) {
    if (!accessToken) {
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    // Verificar que el token sea válido
    try {
      jwt.verify(accessToken, JWT_SECRET);
    } catch (error) {
      // Token inválido o expirado, redirigir al login
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

// Configuración: middleware se ejecuta en todas estas rutas
export const config = {
  matcher: ["/dashboard/:path*", "/me/:path*"],
};
