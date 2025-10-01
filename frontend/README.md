# Frontend - Plataforma Pensionados

Aplicación Next.js 13+ con App Router que implementa un sistema completo de autenticación usando JWT y Mock API con MSW.

## 🚀 Inicio Rápido

### Instalación
```bash
cd frontend
npm install
```

### Desarrollo
```bash
npm run dev
```

**Acceso:** http://localhost:3000

## 🔐 Credenciales de Prueba

- **Admin**: `admin@test.com` / `123456`
- **Usuario**: `user@example.com` / `Password123!`

## 📱 Páginas Disponibles

### `/` - Página Principal
- Landing page con enlaces de navegación
- Acceso a todas las funcionalidades

### `/login` - Inicio de Sesión
- Formulario con validación de campos
- Credenciales pre-cargadas para testing
- Redirección automática al dashboard

### `/dashboard` - Panel Principal
- Página protegida que muestra información del usuario
- Verificación automática de autenticación
- Botón de logout

### `/me` - Mi Perfil
- Edición del nombre del usuario
- Información de cuenta (email, fecha de creación)
- Actualización de perfil con feedback visual

## 🛠️ Tecnologías

- **Next.js 13.5.0** con App Router
- **React 18.2.0** con TypeScript
- **JWT** para autenticación real
- **MSW** para Mock API
- **Cookies** para almacenamiento de tokens
- **Middleware** para protección de rutas

## 🔧 Funcionalidades de Autenticación

### Sistema JWT Completo
- **Access Token**: Expira en 15 minutos
- **Refresh Token**: Expira en 7 días
- **Renovación automática**: Cuando el access token expira
- **Almacenamiento seguro**: En cookies HTTP-only

### Endpoints Mock API
- `POST /users/login` - Autenticación con credenciales
- `POST /users/refresh` - Renovación de tokens
- `GET /users/me` - Obtener perfil del usuario
- `PUT /users/me` - Actualizar perfil del usuario

### Protección de Rutas
- **Middleware**: Verifica tokens en rutas protegidas
- **Rutas protegidas**: `/dashboard` y `/me`
- **Redirección automática**: A login si no hay token válido

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/                    # App Router de Next.js
│   │   ├── dashboard/          # Página protegida
│   │   ├── login/             # Página de login
│   │   ├── me/                # Perfil de usuario
│   │   └── layout.tsx         # Layout principal
│   └── components/
│       └── MSWProvider.tsx    # Inicialización de MSW
├── lib/                       # Utilidades y lógica
│   ├── auth-api.ts           # Cliente de autenticación
│   ├── auth-client.ts        # Manejo de cookies
│   ├── jwt.ts                # Utilidades JWT
│   ├── mock-api.ts           # Lógica de Mock API
│   ├── msw-handlers.ts       # Handlers de MSW
│   └── msw-browser.ts        # Configuración MSW
├── middleware.ts             # Protección de rutas
└── package.json
```

## 🔄 Flujo de Autenticación

1. **Login**: Usuario ingresa credenciales
2. **Validación**: Mock API valida credenciales
3. **Tokens**: Se generan access y refresh tokens JWT reales
4. **Almacenamiento**: Tokens se guardan en cookies
5. **Protección**: Middleware verifica tokens en rutas protegidas
6. **Renovación**: Refresh automático cuando el access token expira
7. **Logout**: Limpieza de tokens y redirección

## 🧪 Testing

```bash
npm run test
```

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run start` - Servidor de producción
- `npm run lint` - Linting del código
- `npm run test` - Ejecutar tests

## 🌐 Variables de Entorno

No se requieren variables de entorno para el desarrollo local. MSW maneja automáticamente la Mock API.

Para producción, configurar:
```env
NEXT_PUBLIC_API_URL=https://api.tudominio.com
```

## 🔒 Seguridad

### Validación de Datos
- Validación de email con regex
- Contraseña mínimo 6 caracteres
- Sanitización de inputs

### Manejo de Tokens
- Tokens JWT con firma criptográfica
- Expiración configurable
- Almacenamiento seguro en cookies
- Limpieza automática en logout

### Protección de Rutas
- Middleware server-side
- Verificación de tokens válidos
- Redirección automática a login

## 🐛 Troubleshooting

### MSW no funciona
- Verificar que estés en modo desarrollo
- Revisar la consola del navegador para errores
- Reiniciar el servidor de desarrollo

### Token expirado
- El sistema debería renovar automáticamente
- Si persiste, hacer logout y login nuevamente
- Verificar configuración de cookies

### Rutas protegidas no funcionan
- Verificar configuración del middleware
- Revisar que las rutas estén en el matcher
- Comprobar que el token esté en las cookies

## 📊 Rendimiento

- **App Router**: Routing optimizado de Next.js 13+
- **Lazy Loading**: Componentes cargados bajo demanda
- **Middleware**: Verificación eficiente de tokens
- **MSW**: Mock API sin impacto en rendimiento

## 🚀 Despliegue

### Vercel (Recomendado)
```bash
npm run build
# Desplegar en Vercel
```

### Otras Plataformas
```bash
npm run build
npm run start
```

## 🔄 Actualizaciones Futuras

- [ ] Integración con backend real
- [ ] Manejo de archivos y documentos
- [ ] Notificaciones push
- [ ] Modo offline
- [ ] Tests unitarios con Jest

---

**Parte del sistema completo de Plataforma Pensionados - Frontend con autenticación JWT y Mock API.**