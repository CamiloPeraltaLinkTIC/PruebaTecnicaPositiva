import Link from "next/link";
import { Navigation } from "../components/Navigation";

export default function Home() {
  return (
    <div className="container">
      <div className="header">
        <h1>Plataforma Pensionados</h1>
        <p>Sistema de gestión de documentos para pensionados</p>
      </div>
      
      <div className="card">
        <h2>Bienvenido al Sistema</h2>
        <p>Esta es una demostración de la plataforma de gestión de documentos para pensionados.</p>
        
        <Navigation />
      </div>
      
      <div className="card">
        <h3>Credenciales de Prueba</h3>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div>
            <strong>Administrador:</strong><br/>
            Email: admin@test.com<br/>
            Password: 123456
          </div>
          <div>
            <strong>Usuario:</strong><br/>
            Email: user@example.com<br/>
            Password: Password123!
          </div>
        </div>
      </div>
    </div>
  );
}