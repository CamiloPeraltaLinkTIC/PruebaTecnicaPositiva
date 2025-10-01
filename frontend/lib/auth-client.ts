"use client";

export function getAccessTokenClient(): string | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem("accessToken");
  console.log('🔍 Obteniendo token del localStorage:', token);
  return token;
}

export function setAccessTokenClient(token: string) {
  if (typeof window === 'undefined') return;
  console.log('💾 Guardando token en localStorage:', token);
  localStorage.setItem("accessToken", token);
  // Verificar que se guardó correctamente
  const saved = localStorage.getItem("accessToken");
  console.log('✅ Token guardado correctamente:', saved);
}

export function clearAccessTokenClient() {
  if (typeof window === 'undefined') return;
  console.log('🗑️ Limpiando tokens del localStorage');
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}
