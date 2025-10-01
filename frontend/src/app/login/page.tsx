// app/login/page.tsx
"use client";
import React, { useState } from "react";
import { login } from "../../../lib/auth-api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function validate() {
    if (!email) return "Email requerido";
    if (!/\S+@\S+\.\S+/.test(email)) return "Email inválido";
    if (!password || password.length < 6) return "Password mínimo 6 caracteres";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    if (v) { setError(v); return; }
    setLoading(true); setError(null);
    try {
      console.log('Intentando login con:', email);
      const result = await login(email, password);
      console.log('Login exitoso:', result);
      
      // Pequeño delay para asegurar que el token se guarde
      await new Promise(resolve => setTimeout(resolve, 100));
      
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Error en login:', err);
      setError(err.message || 'Error de login');
    } finally { setLoading(false); }
  }

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '2rem' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: '#2563eb', marginBottom: '0.5rem' }}>Iniciar Sesión</h1>
          <p style={{ color: '#6b7280' }}>Accede a tu cuenta de pensionado</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              className="form-input"
              value={email} 
              onChange={(e)=>setEmail(e.target.value)} 
              type="email" 
              placeholder="tu@email.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input 
              className="form-input"
              value={password} 
              onChange={(e)=>setPassword(e.target.value)} 
              type="password" 
              placeholder="Tu contraseña"
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Iniciar Sesión'}
          </button>
        </form>

        {error && (
          <div className="alert alert-error" style={{ marginTop: '1rem' }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f3f4f6', borderRadius: '6px' }}>
          <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Credenciales de Prueba:</h4>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>Admin:</strong> admin@test.com / 123456
            </div>
            <div>
              <strong>Usuario:</strong> user@example.com / Password123!
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link href="/" className="btn btn-secondary">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}