export async function login(email: string, password: string) {
  const res = await fetch('/users/login', {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Credenciales inválidas");
  }

  const data = await res.json();
  
  // Guardar tokens en cookies
  if (typeof window !== 'undefined') {
    const { setAccessTokenClient } = await import('./auth-client');
    setAccessTokenClient(data.accessToken);
    document.cookie = `refreshToken=${data.refreshToken}; path=/; max-age=${7 * 24 * 60 * 60}`; // 7 días
  }

  return data;
}

export async function logout() {
  // Limpiar tokens de las cookies
  if (typeof window !== 'undefined') {
    const { clearAccessTokenClient } = await import('./auth-client');
    clearAccessTokenClient();
  }
}

export async function refresh() {
  if (typeof window === 'undefined') {
    throw new Error("No se puede refrescar el token en el servidor");
  }

  const refreshToken = document.cookie
    .split('; ')
    .find(row => row.startsWith('refreshToken='))
    ?.split('=')[1];

  if (!refreshToken) {
    throw new Error("No hay refresh token disponible");
  }

  const res = await fetch('/users/refresh', {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "No se pudo refrescar el token");
  }

  const data = await res.json();
  
  // Actualizar tokens en cookies
  const { setAccessTokenClient } = await import('./auth-client');
  setAccessTokenClient(data.accessToken);
  document.cookie = `refreshToken=${data.refreshToken}; path=/; max-age=${7 * 24 * 60 * 60}`;

  return data;
}

export async function getMe() {
  const { getAccessTokenClient } = await import('./auth-client');
  const accessToken = getAccessTokenClient();

  if (!accessToken) {
    throw new Error("No hay token de acceso disponible");
  }

  const res = await fetch('/users/me', {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      // Token expirado, intentar refresh
      try {
        await refresh();
        const newToken = getAccessTokenClient();
        const retryRes = await fetch('/users/me', {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${newToken}`,
          },
        });
        
        if (!retryRes.ok) {
          throw new Error("No se pudo obtener el perfil del usuario");
        }
        
        return retryRes.json();
      } catch (refreshError) {
        throw new Error("Sesión expirada. Por favor, inicia sesión nuevamente.");
      }
    }
    
    const error = await res.json();
    throw new Error(error.error || "No se pudo obtener el perfil del usuario");
  }

  return res.json();
}
export async function updateMe(data: { name: string }) {
  const { getAccessTokenClient } = await import('./auth-client');
  const accessToken = getAccessTokenClient();

  if (!accessToken) {
    throw new Error("No hay token de acceso disponible");
  }

  const res = await fetch('/users/me', {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    if (res.status === 401) {
      // Token expirado, intentar refresh
      try {
        await refresh();
        const newToken = getAccessTokenClient();
        const retryRes = await fetch('/users/me', {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${newToken}`,
          },
          body: JSON.stringify(data),
        });
        
        if (!retryRes.ok) {
          throw new Error("No se pudo actualizar el perfil");
        }
        
        return retryRes.json();
      } catch (refreshError) {
        throw new Error("Sesión expirada. Por favor, inicia sesión nuevamente.");
      }
    }
    
    const error = await res.json();
    throw new Error(error.error || "No se pudo actualizar el perfil");
  }

  return res.json();
}
