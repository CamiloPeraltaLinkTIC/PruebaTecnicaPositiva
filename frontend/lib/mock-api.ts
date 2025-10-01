// lib/mock-api.ts
import jwt from 'jsonwebtoken';

// Mock data para usuarios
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

// Clave secreta para JWT (en producción sería una variable de entorno)
const JWT_SECRET = "your-super-secret-jwt-key-change-in-production";
const JWT_REFRESH_SECRET = "your-super-secret-refresh-key-change-in-production";

// Configuración de tokens
const ACCESS_TOKEN_EXPIRY = "15m"; // 15 minutos
const REFRESH_TOKEN_EXPIRY = "7d"; // 7 días

export function generateTokens(user: any) {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    iat: Math.floor(Date.now() / 1000)
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { 
    expiresIn: ACCESS_TOKEN_EXPIRY 
  });
  
  const refreshToken = jwt.sign(
    { sub: user.id }, 
    JWT_REFRESH_SECRET, 
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken };
}

export function verifyAccessToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch (error) {
    return null;
  }
}

export function verifyRefreshToken(token: string) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as any;
  } catch (error) {
    return null;
  }
}

export function findUserByEmail(email: string) {
  return mockUsers.find(user => user.email === email);
}

export function findUserById(id: string) {
  return mockUsers.find(user => user.id === id);
}

export function updateUser(id: string, updates: Partial<typeof mockUsers[0]>) {
  const userIndex = mockUsers.findIndex(user => user.id === id);
  if (userIndex !== -1) {
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
    return mockUsers[userIndex];
  }
  return null;
}

// Mock API handlers
export const mockApiHandlers = {
  // POST /users/login
  login: async (email: string, password: string) => {
    const user = findUserByEmail(email);
    
    if (!user || user.password !== password) {
      throw new Error("Credenciales inválidas");
    }

    const { accessToken, refreshToken } = generateTokens(user);
    
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    };
  },

  // POST /users/refresh
  refresh: async (refreshToken: string) => {
    const decoded = verifyRefreshToken(refreshToken);
    
    if (!decoded) {
      throw new Error("Refresh token inválido o expirado");
    }

    const user = findUserById(decoded.sub);
    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    
    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    };
  },

  // GET /users/me
  getMe: async (accessToken: string) => {
    const decoded = verifyAccessToken(accessToken);
    
    if (!decoded) {
      throw new Error("Token de acceso inválido o expirado");
    }

    const user = findUserById(decoded.sub);
    if (!user) {
      throw new Error("Usuario no encontrado");
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    };
  },

  // PUT /users/me
  updateMe: async (accessToken: string, updates: { name: string }) => {
    const decoded = verifyAccessToken(accessToken);
    
    if (!decoded) {
      throw new Error("Token de acceso inválido o expirado");
    }

    const updatedUser = updateUser(decoded.sub, updates);
    if (!updatedUser) {
      throw new Error("Usuario no encontrado");
    }

    return {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      createdAt: updatedUser.createdAt
    };
  }
};
