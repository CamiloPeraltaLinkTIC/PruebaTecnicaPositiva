# Prueba Técnica - Plataforma Pensionados

Este repositorio contiene la implementación completa de una plataforma de gestión de documentos para pensionados, dividida en frontend (Next.js) y backend (Python Lambda).

## 📁 Estructura del Proyecto

```
PruebaPositiva/
├── frontend/                 # Aplicación Next.js con autenticación
│   ├── src/
│   ├── lib/
│   ├── package.json
│   └── README.md
├── backend/                  # Lambda Python con S3 y DynamoDB
│   └── lambdas/
│       ├── lambda_function.py
│       ├── tests/
│       └── README.md
└── README.md                 # Este archivo
```

## 🚀 Inicio Rápido

### Frontend (Next.js + Auth)

```bash
cd frontend
npm install
npm run dev
```

**Acceso:** http://localhost:3000

**Credenciales de prueba:**
- Email: `admin@test.com` / Password: `123456`
- Email: `user@example.com` / Password: `Password123!`

### Backend (Python Lambda)

```bash
cd backend/lambdas
pip install -r requirements.txt
python setup_local.py
pytest
```

## 📋 Funcionalidades Implementadas

### ✅ Parte 1 - Frontend (Next.js + Auth con Mock API)

- **Login** (`/login`): Formulario con validación de campos
- **Dashboard** (`/dashboard`): Página protegida con información del usuario
- **Perfil** (`/me`): Edición de datos del usuario
- **Autenticación JWT**: Tokens reales con refresh automático
- **Protección de rutas**: Middleware que restringe acceso
- **Mock API**: MSW simulando endpoints `/users/login`, `/users/refresh`, `/users/me`

### ✅ Parte 2 - Backend (Python Lambda + S3 + DynamoDB)

- **POST /documents**: Subida de documentos con validación completa
- **GET /documents/{user_id}/{document_type}**: Consulta de documentos
- **Validación robusta**: Payload, base64, campos requeridos
- **Manejo de errores**: 400, 404, 500 con logging detallado
- **Pruebas unitarias**: Cobertura completa con moto/boto3 mocks
- **VPC Endpoints**: Diseñado para funcionar sin NAT Gateway

## 🔧 Tecnologías Utilizadas

### Frontend
- **Next.js 13.5.0** con App Router
- **React 18.2.0** con TypeScript
- **JWT** para autenticación
- **MSW** para Mock API
- **Cookies** para almacenamiento de tokens

### Backend
- **Python 3.11** con AWS Lambda
- **boto3** para servicios AWS
- **moto** para mocking de AWS
- **pytest** para testing
- **S3** para almacenamiento de archivos
- **DynamoDB** para metadata

## 🧪 Testing

### Frontend
```bash
cd frontend
npm run test
```

### Backend
```bash
cd backend/lambdas
pytest                    # Ejecutar todas las pruebas
pytest --cov             # Con cobertura de código
pytest tests/test_handler.py::TestUploadDocument  # Pruebas específicas
```

## 📚 Documentación Detallada

- **[Frontend README](frontend/README.md)**: Guía completa del frontend
- **[Backend README](backend/lambdas/README.md)**: Guía completa del backend

## 🔐 Seguridad

### Frontend
- Validación de campos en cliente
- Tokens JWT con expiración (15 min access, 7 días refresh)
- Middleware de protección de rutas
- Manejo seguro de cookies

### Backend
- Validación exhaustiva de payloads
- Manejo de errores sin exposición de información sensible
- Logging detallado para CloudWatch
- Diseño para VPC privada

## 🏗️ Arquitectura

### Flujo de Autenticación
1. Usuario ingresa credenciales en `/login`
2. Mock API valida y retorna JWT tokens
3. Tokens se almacenan en cookies
4. Middleware protege rutas sensibles
5. Refresh automático cuando el token expira

### Flujo de Documentos
1. Cliente envía documento en base64 a `POST /documents`
2. Lambda valida payload y decodifica archivo
3. Archivo se guarda en S3 con estructura `{user_id}/{timestamp}_{type}.pdf`
4. Metadata se persiste en DynamoDB
5. Consulta con `GET /documents/{user_id}/{type}` retorna último documento

## 🚀 Despliegue

### Frontend
- Compatible con Vercel, Netlify, o cualquier plataforma Next.js
- Variables de entorno para configuración de API

### Backend
- Empaquetado como ZIP para AWS Lambda
- Configuración de VPC Endpoints para S3 y DynamoDB
- Permisos IAM específicos para recursos utilizados

## 📊 Métricas y Monitoreo

- **CloudWatch Logs**: Logs automáticos de Lambda
- **Métricas**: Duración, errores, invocaciones
- **Alertas**: Configurables para errores 5xx

## 🤝 Contribución

1. Fork del repositorio
2. Crear rama para feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit de cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📝 Notas de Desarrollo

- El frontend usa MSW solo en desarrollo para simular la API
- El backend está diseñado para funcionar en VPC privada
- Todas las pruebas usan mocks para evitar dependencias externas
- El código sigue buenas prácticas de seguridad y manejo de errores

## 🐛 Troubleshooting

### Frontend
- **Error de MSW**: Verificar que esté en modo desarrollo
- **Token expirado**: El refresh automático debería manejar esto
- **Rutas protegidas**: Verificar que el middleware esté configurado

### Backend
- **Error de S3**: Verificar permisos IAM y configuración de bucket
- **Error de DynamoDB**: Verificar permisos y configuración de tabla
- **Tests fallando**: Ejecutar `python setup_local.py` primero

---

**Desarrollado como prueba técnica para evaluación de capacidades en autenticación frontend y procesamiento seguro de documentos backend.**
