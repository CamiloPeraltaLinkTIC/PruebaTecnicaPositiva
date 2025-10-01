// Mock users para desarrollo
const mockUsers = [
  {
    id: "1",
    email: "admin@test.com",
    password: "123456",
    name: "Admin User",
    createdAt: "2024-01-01T00:00:00.000Z"
  },
  {
    id: "2",
    email: "user@example.com",
    password: "Password123!",
    name: "Test User",
    createdAt: "2024-01-15T10:30:00.000Z"
  }
];

export async function login(email: string, password: string) {
  console.log('🔐 Iniciando login para:', email);
  
  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 500));

  // Buscar usuario
  const user = mockUsers.find(u => u.email === email && u.password === password);
  console.log('👤 Usuario encontrado:', user ? 'Sí' : 'No');

  if (!user) {
    throw new Error("Credenciales inválidas");
  }

  // Generar tokens mock más simples
  const accessToken = `token_${user.id}_${Date.now()}`;
  const refreshToken = `refresh_${user.id}_${Date.now()}`;

  const data = {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }
  };

  console.log('🎫 Tokens generados:', { accessToken, refreshToken });

  // Guardar tokens directamente en localStorage
  if (typeof window !== 'undefined') {
    console.log('💾 Guardando en localStorage...');
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    // Verificar inmediatamente
    const savedAccess = localStorage.getItem('accessToken');
    const savedRefresh = localStorage.getItem('refreshToken');
    console.log('✅ Verificación - Access:', !!savedAccess, 'Refresh:', !!savedRefresh);
    console.log('🔍 Token guardado:', savedAccess);
  }

  return data;
}

export async function logout() {
  console.log('🚪 Cerrando sesión...');
  // Limpiar tokens del localStorage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    console.log('✅ Tokens eliminados del localStorage');
  }
}

export async function refresh() {
  console.log('🔄 Refrescando token...');
  
  if (typeof window === 'undefined') {
    throw new Error("No se puede refrescar el token en el servidor");
  }

  const refreshToken = localStorage.getItem('refreshToken');
  console.log('🔑 Refresh token:', refreshToken);
  
  if (!refreshToken) {
    throw new Error("No hay refresh token disponible");
  }

  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 300));

  // Extraer user ID del refresh token mock (formato: refresh_1_timestamp)
  const tokenParts = refreshToken.split('_');
  if (tokenParts.length < 2) {
    throw new Error("Refresh token inválido");
  }
  
  const userId = tokenParts[1];
  const user = mockUsers.find(u => u.id === userId);

  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  // Generar nuevos tokens
  const accessToken = `token_${user.id}_${Date.now()}`;
  const newRefreshToken = `refresh_${user.id}_${Date.now()}`;

  const data = {
    accessToken,
    refreshToken: newRefreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }
  };

  // Actualizar tokens en localStorage
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  console.log('✅ Tokens refrescados');

  return data;
}

export async function getMe() {
  console.log('🔍 getMe() iniciado');
  
  // Obtener token directamente del localStorage
  if (typeof window === 'undefined') {
    throw new Error("No hay token de acceso disponible");
  }
  
  const accessToken = localStorage.getItem('accessToken');
  console.log('🔑 Token obtenido:', accessToken);

  if (!accessToken) {
    throw new Error("No hay token de acceso disponible");
  }

  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 300));

  // Extraer user ID del token mock (formato: token_1_timestamp)
  const tokenParts = accessToken.split('_');
  console.log('🔍 Partes del token:', tokenParts);
  
  if (tokenParts.length < 2) {
    throw new Error("Token inválido");
  }
  
  const userId = tokenParts[1]; // El ID está en la segunda posición
  console.log('👤 User ID extraído:', userId);
  
  const user = mockUsers.find(u => u.id === userId);
  console.log('👤 Usuario encontrado:', user);
  
  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}
export async function updateMe(data: { name: string }) {
  console.log('✏️ Actualizando perfil...');
  
  if (typeof window === 'undefined') {
    throw new Error("No hay token de acceso disponible");
  }
  
  const accessToken = localStorage.getItem('accessToken');
  console.log('🔑 Token para updateMe:', accessToken);

  if (!accessToken) {
    throw new Error("No hay token de acceso disponible");
  }

  // Simular delay de red
  await new Promise(resolve => setTimeout(resolve, 300));

  // Extraer user ID del token mock
  const tokenParts = accessToken.split('_');
  if (tokenParts.length < 2) {
    throw new Error("Token inválido");
  }
  
  const userId = tokenParts[1];
  const userIndex = mockUsers.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    throw new Error("Usuario no encontrado");
  }

  // Actualizar usuario
  mockUsers[userIndex].name = data.name;
  console.log('✅ Usuario actualizado:', mockUsers[userIndex]);

  return {
    id: mockUsers[userIndex].id,
    name: mockUsers[userIndex].name,
    email: mockUsers[userIndex].email,
    createdAt: mockUsers[userIndex].createdAt
  };
}
