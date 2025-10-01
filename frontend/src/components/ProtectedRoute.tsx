// components/ProtectedRoute.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessTokenClient } from '../../lib/auth-client';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = getAccessTokenClient();
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="container">
        <div className="loading">
          Verificando autenticación...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-warning">
            <h3>Acceso Restringido</h3>
            <p>Necesitas iniciar sesión para acceder a esta página.</p>
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button 
              onClick={() => router.push('/login')} 
              className="btn btn-primary"
            >
              Ir al Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
