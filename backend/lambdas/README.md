# Backend - Lambda Python con S3 y DynamoDB

Este backend implementa una Lambda de Python que maneja documentos de usuarios usando S3 para almacenamiento y DynamoDB para metadata, diseñada para funcionar dentro de una VPC privada usando solo VPC Endpoints.

## Arquitectura

- **AWS Lambda**: Función Python 3.11 que procesa documentos
- **S3**: Almacenamiento de archivos PDF bajo `s3://user-documents/{user_id}/{timestamp}_{document_type}.pdf`
- **DynamoDB**: Tabla `user_documents` para metadata de documentos
- **VPC Endpoints**: Sin NAT Gateway, solo endpoints para S3 y DynamoDB

## Endpoints

### POST /documents
Sube un documento para un usuario.

**Payload:**
```json
{
  "user_id": "123",
  "document_type": "cedula",
  "file_content": "base64_encoded_pdf_content"
}
```

**Respuesta exitosa (200):**
```json
{
  "message": "Document uploaded successfully",
  "s3_key": "123/2024-01-15_14-22-00_cedula.pdf",
  "user_id": "123",
  "document_type": "cedula"
}
```

**Errores:**
- `400`: Payload inválido, campos faltantes, base64 inválido
- `500`: Error en S3 o DynamoDB

### GET /documents/{user_id}/{document_type}
Consulta el último documento de un usuario por tipo.

**Respuesta exitosa (200):**
```json
{
  "user_id": "123",
  "document_type": "cedula",
  "s3_key": "123/2024-01-15_14-22-00_cedula.pdf",
  "uploaded_at": "2024-01-15T14:22:00Z",
  "file_content": "base64_encoded_pdf_content"
}
```

**Errores:**
- `404`: Documento no encontrado
- `500`: Error en S3 o DynamoDB

## Instalación y Configuración

### Prerrequisitos
- Python 3.11+
- pip

### Instalación de dependencias
```bash
cd backend/lambdas
pip install -r requirements.txt
```

### Configuración del entorno local
```bash
python setup_local.py
```

## Ejecución de Pruebas

### Ejecutar todas las pruebas
```bash
pytest
```

### Ejecutar pruebas con cobertura
```bash
pytest --cov=lambda_function --cov-report=html
```

### Ejecutar pruebas específicas
```bash
# Solo pruebas de subida
pytest tests/test_handler.py::TestUploadDocument

# Solo pruebas de consulta
pytest tests/test_handler.py::TestGetDocument

# Prueba específica
pytest tests/test_handler.py::TestUploadDocument::test_upload_valid_document
```

## Casos de Prueba Cubiertos

### Subida de Documentos (POST /documents)
- ✅ Subida exitosa con payload válido
- ✅ Payload malformado (400)
- ✅ Campos faltantes (400)
- ✅ Contenido base64 inválido (400)
- ✅ Contenido vacío (400)
- ✅ Error en S3 (500)
- ✅ Error en DynamoDB (500)

### Consulta de Documentos (GET /documents/{user_id}/{document_type})
- ✅ Consulta exitosa de documento existente
- ✅ Documento inexistente (404)
- ✅ Parámetros de ruta faltantes (400)
- ✅ Error en S3 durante consulta (500)

### Handler Principal
- ✅ Endpoint no válido (404)
- ✅ Headers de respuesta correctos

## Estructura del Proyecto

```
backend/lambdas/
├── lambda_function.py      # Función principal de Lambda
├── requirements.txt        # Dependencias Python
├── pytest.ini            # Configuración de pytest
├── setup_local.py        # Script de configuración local
├── tests/
│   └── test_handler.py   # Pruebas unitarias completas
└── README.md             # Este archivo
```

## Consideraciones de Seguridad

1. **Validación de entrada**: Todos los campos son validados antes del procesamiento
2. **Manejo de errores**: Errores específicos sin exponer información sensible
3. **Logging**: Registro detallado para CloudWatch sin datos sensibles
4. **VPC**: Funciona dentro de VPC privada sin acceso a internet público

## Despliegue en AWS

### Empaquetado para Lambda
```bash
# Crear paquete de despliegue
zip -r lambda-deployment.zip lambda_function.py

# O con dependencias
pip install -r requirements.txt -t .
zip -r lambda-deployment.zip .
```

### Configuración de Lambda
- **Runtime**: Python 3.11
- **Handler**: lambda_function.lambda_handler
- **Timeout**: 30 segundos
- **Memory**: 256 MB
- **VPC**: Configurar para usar VPC Endpoints

### Variables de Entorno
- `S3_BUCKET`: user-documents
- `DYNAMODB_TABLE`: user_documents

### Permisos IAM Requeridos
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::user-documents/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Query",
        "dynamodb:PutItem",
        "dynamodb:Scan"
      ],
      "Resource": "arn:aws:dynamodb:*:*:table/user_documents"
    }
  ]
}
```

## Monitoreo y Logging

- **CloudWatch Logs**: Logs automáticos de la función Lambda
- **Métricas**: Duración, errores, invocaciones
- **Alertas**: Configurar alarmas para errores 5xx

## Limitaciones y Consideraciones

1. **Tamaño de archivo**: Limitado por el timeout de Lambda (30s)
2. **Concurrencia**: DynamoDB puede necesitar ajuste de capacidad
3. **VPC**: Solo funciona con VPC Endpoints configurados
4. **Base64**: Aumenta el tamaño del payload en ~33%
