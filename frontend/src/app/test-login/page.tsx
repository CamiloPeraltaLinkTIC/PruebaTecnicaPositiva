// app/test-login/page.tsx
"use client";
import React, { useState } from "react";
import { login } from "../../../lib/auth-api";
import { getAccessTokenClient } from "../../../lib/auth-client";

export default function TestLoginPage() {
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("Password123!");
  const [result, setResult] = useState<string>("");
  const [token, setToken] = useState<string>("");

  async function handleLogin() {
    try {
      console.log('🧪 Iniciando test de login...');
      setResult('Iniciando login...');
      
      const loginResult = await login(email, password);
      console.log('✅ Login exitoso:', loginResult);
      setResult(`Login exitoso: ${JSON.stringify(loginResult, null, 2)}`);
      
      // Verificar token inmediatamente
      const savedToken = getAccessTokenClient();
      console.log('🔍 Token guardado:', savedToken);
      setToken(savedToken || 'No hay token');
      
    } catch (error: any) {
      console.error('❌ Error en login:', error);
      setResult(`Error: ${error.message}`);
    }
  }

  function checkToken() {
    const currentToken = getAccessTokenClient();
    console.log('🔍 Token actual:', currentToken);
    setToken(currentToken || 'No hay token');
  }

  function clearStorage() {
    localStorage.clear();
    console.log('🗑️ localStorage limpiado');
    setToken('No hay token');
    setResult('localStorage limpiado');
  }

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '2rem' }}>
      <div className="card">
        <h1>🧪 Test de Login</h1>
        <p>Esta página te permite probar el login y verificar el almacenamiento de tokens.</p>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input
            className="form-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <button onClick={handleLogin} className="btn btn-primary">
            Probar Login
          </button>
          <button onClick={checkToken} className="btn btn-secondary">
            Verificar Token
          </button>
          <button onClick={clearStorage} className="btn btn-danger">
            Limpiar Storage
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Token Actual:</label>
          <div style={{ 
            padding: '1rem', 
            background: '#f3f4f6', 
            borderRadius: '6px', 
            fontFamily: 'monospace',
            wordBreak: 'break-all'
          }}>
            {token}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Resultado:</label>
          <div style={{ 
            padding: '1rem', 
            background: '#f3f4f6', 
            borderRadius: '6px', 
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap'
          }}>
            {result}
          </div>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <a href="/login" className="btn btn-secondary">Ir al Login Real</a>
          <a href="/dashboard" className="btn btn-secondary">Ir al Dashboard</a>
          <a href="/" className="btn btn-secondary">Volver al Inicio</a>
        </div>
      </div>
    </div>
  );
}
