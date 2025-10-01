// app/me/page.tsx
"use client";
import React, { useEffect, useState } from "react";
import { getMe, updateMe } from "../../../lib/auth-api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "../../components/ProtectedRoute";

function MeContent() {
  const [user, setUser] = useState<any | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    getMe()
      .then(u => { 
        setUser(u); 
        setName(u.name); 
      })
      .catch((err) => {
        console.error('Error obteniendo perfil:', err);
        setError(err.message || 'Error obteniendo perfil');
      })
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      const updated = await updateMe({ name });
      setUser(updated);
      alert('Perfil actualizado correctamente');
    } catch (e: any) { 
      alert(e.message || 'Error al guardar'); 
    } finally { 
      setSaving(false); 
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          Cargando perfil...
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
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Mi Perfil</h1>
        <p>Gestiona tu información personal</p>
      </div>
      
      <div className="card">
        <h2>Información Personal</h2>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <div style={{ padding: '0.75rem', background: '#f3f4f6', borderRadius: '6px', color: '#6b7280' }}>
            {user.email}
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Nombre</label>
          <input 
            className="form-input"
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Tu nombre completo"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Fecha de creación</label>
          <div style={{ padding: '0.75rem', background: '#f3f4f6', borderRadius: '6px', color: '#6b7280' }}>
            {new Date(user.createdAt).toLocaleString()}
          </div>
        </div>
        
        <button 
          onClick={save} 
          disabled={saving}
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
        >
          {saving ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </div>
      
      <div className="card">
        <h3>Navegación</h3>
        <div className="nav">
          <Link href="/dashboard" className="btn btn-secondary">Dashboard</Link>
          <Link href="/" className="btn btn-secondary">Inicio</Link>
        </div>
      </div>
    </div>
  );
}

export default function MePage() {
  return (
    <ProtectedRoute>
      <MeContent />
    </ProtectedRoute>
  );
}