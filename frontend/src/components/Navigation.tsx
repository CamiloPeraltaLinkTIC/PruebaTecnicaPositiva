// components/Navigation.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAccessTokenClient } from '../../lib/auth-client';

export function Navigation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay token de acceso
    const token = getAccessTokenClient();
    setIsAuthenticated(!!token);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="nav">
        <Link href="/" className="btn btn-secondary">Inicio</Link>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="nav">
        <Link href="/dashboard" className="btn btn-primary">Dashboard</Link>
        <Link href="/me" className="btn btn-secondary">Mi Perfil</Link>
        <Link href="/" className="btn btn-secondary">Inicio</Link>
      </div>
    );
  }

  return (
    <div className="nav">
      <Link href="/login" className="btn btn-primary">Iniciar Sesión</Link>
      <Link href="/" className="btn btn-secondary">Inicio</Link>
    </div>
  );
}
