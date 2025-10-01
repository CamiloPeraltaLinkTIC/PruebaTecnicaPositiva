// app/dashboard/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { getMe, logout } from "../../../lib/auth-api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "../../components/ProtectedRoute";

function DashboardContent() {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    console.log('🚀 Dashboard iniciando...');
    
    // Verificar si hay token antes de hacer la llamada
    if (typeof window === 'undefined') {
      setError('No se puede acceder al localStorage en el servidor');
      setLoading(false);
      return;
    }
    
    const token = localStorage.getItem('accessToken');
    console.log('🔑 Token disponible en dashboard:', !!token);
    console.log('🔍 Token completo:', token);
    
    if (!token) {
      console.log('❌ No hay token disponible');
      setError('No hay token de acceso disponible');
      setLoading(false);
      return;
    }

    // Pequeño delay para asegurar que el token esté disponible
    const timer = setTimeout(() => {
      console.log('📞 Llamando a getMe()...');
      getMe()
        .then(u => {
          console.log('✅ Usuario obtenido exitosamente:', u);
          setUser(u);
        })
        .catch((err) => {
          console.error('❌ Error obteniendo usuario:', err);
          setError(err.message || 'Error obteniendo datos del usuario');
        })
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          Cargando dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">
            {error}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link href="/login" className="btn btn-primary">
              Volver al Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-warning">
            No se encontró información del usuario
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link href="/login" className="btn btn-primary">
              Volver al Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Dashboard</h1>
        <p>Panel de control del sistema</p>
      </div>
      
      <div className="card">
        <h2>Bienvenido, {user.name}</h2>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>ID:</strong> {user.id}</p>
        <p><strong>Miembro desde:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
        
        <div style={{ marginTop: '2rem' }}>
          <button 
            onClick={() => { 
              logout(); 
              router.push('/login'); 
            }} 
            className="btn btn-danger"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
      
      <div className="card">
        <h3>Navegación</h3>
        <div className="nav">
          <Link href="/me" className="btn btn-secondary">Mi Perfil</Link>
          <Link href="/" className="btn btn-secondary">Inicio</Link>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}