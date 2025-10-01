"use server";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// auth-server.ts

// 1. Marca la función como 'async'
export async function getAccessToken(): Promise<string | null> {
  // 2. Usa 'await' para obtener el objeto de cookies
  const cookieStore = await cookies(); 
  
  // Ahora 'cookieStore' es ReadonlyRequestCookies, que tiene el método .get()
  return cookieStore.get("accessToken")?.value ?? null;
}

// 🔹 Escritura: se usa dentro de un route handler
export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken: string) {
  res.cookies.set("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.cookies.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return res;
}

// 🔹 Borrar cookies
export function clearAuthCookies(res: NextResponse) {
  res.cookies.delete("accessToken");
  res.cookies.delete("refreshToken");
  return res;
}
