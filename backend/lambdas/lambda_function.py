# backend/lambdas/lambda_function.py
import json
import base64
import boto3
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from botocore.exceptions import ClientError

# Configurar logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Configuración
S3_BUCKET = 'user-documents'
DYNAMODB_TABLE = 'user_documents'

def get_s3_client():
    return boto3.client('s3', region_name='us-east-1')

def get_dynamodb():
    return boto3.resource('dynamodb', region_name='us-east-1')

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler principal que maneja las operaciones de documentos.
    
    Rutas soportadas:
    - POST /documents - Subir documento
    - GET /documents/{user_id}/{document_type} - Consultar documento
    """
    try:
        # Parsear el evento
        http_method = event.get('httpMethod', '')
        path = event.get('path', '')
        path_parameters = event.get('pathParameters') or {}
        
        logger.info(f"Processing {http_method} {path}")
        
        if http_method == 'POST' and path == '/documents':
            return handle_upload_document(event)
        elif http_method == 'GET' and path.startswith('/documents/'):
            return handle_get_document(event)
        else:
            return create_response(404, {'error': 'Endpoint not found'})
            
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return create_response(500, {'error': 'Internal server error'})

def handle_upload_document(event):
    """
    Maneja la subida de documentos a S3 y guarda metadata en DynamoDB
    """
    try:
        # Parsear el body del evento
        body = json.loads(event['body'])
        user_id = body.get('user_id')
        document_type = body.get('document_type')
        file_content = body.get('file_content')
        
        # Validar campos requeridos
        if not user_id or not document_type or file_content is None:
            return create_response(400, {'error': 'Missing required fields'})
        
        # Validar base64 ANTES de intentar usar AWS
        try:
            decoded_content = base64.b64decode(file_content, validate=True)
            if not decoded_content:
                return create_response(400, {'error': 'File content cannot be empty'})
        except Exception as e:
            return create_response(400, {'error': 'Invalid base64 content'})
        
        s3_client = get_s3_client()
        dynamodb = get_dynamodb()
        table = dynamodb.Table(DYNAMODB_TABLE)
        
        # Generar timestamp para el nombre del archivo
        timestamp = datetime.utcnow().strftime('%Y-%m-%d_%H-%M-%S')
        s3_key = f"{user_id}/{timestamp}_{document_type}.pdf"
        
        # Subir archivo a S3
        try:
            s3_client.put_object(
                Bucket=S3_BUCKET,
                Key=s3_key,
                Body=decoded_content,
                ContentType='application/pdf'
            )
        except Exception as e:
            logger.error(f"Error uploading to S3: {str(e)}")
            return create_response(500, {'error': f"S3 upload failed: {str(e)}"})
        
        # Guardar metadata en DynamoDB
        try:
            table.put_item(
                Item={
                    'user_id': user_id,
                    'document_type': document_type,
                    's3_key': s3_key,
                    'uploaded_at': datetime.utcnow().isoformat() + 'Z'
                }
            )
        except Exception as e:
            logger.error(f"Error saving metadata to DynamoDB: {str(e)}")
            return create_response(500, {'error': f"Failed to save metadata: {str(e)}"})
        
        # Respuesta exitosa
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
            },
            'body': json.dumps({
                'message': 'Document uploaded successfully',
                's3_key': s3_key,
                'user_id': user_id,
                'document_type': document_type
            })
        }
        
    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON in request body'})
    except Exception as e:
        logger.error(f"Error in handle_upload_document: {str(e)}")
        return create_response(500, {'error': 'Internal server error'})

def handle_get_document(event: Dict[str, Any]) -> Dict[str, Any]:
    """
    Maneja la consulta de documentos (GET /documents/{user_id}/{document_type})
    """
    try:
        path_parameters = event.get('pathParameters') or {}
        
        user_id = path_parameters.get('user_id')
        document_type = path_parameters.get('document_type')
        
        if not user_id or not document_type:
            return create_response(400, {'error': 'Missing user_id or document_type in path'})
        
        # Crear cliente local dynamodb
        dynamodb = get_dynamodb()

        # Buscar en DynamoDB el último documento del usuario con ese tipo
        try:
            table = dynamodb.Table(DYNAMODB_TABLE)
            
            # Query para obtener documentos del usuario ordenados por fecha de subida
            response = table.query(
                KeyConditionExpression='user_id = :user_id',
                FilterExpression='document_type = :doc_type',
                ExpressionAttributeValues={
                    ':user_id': user_id,
                    ':doc_type': document_type
                },
                ScanIndexForward=False  # Orden descendente (más reciente primero)
            )
            
            items = response.get('Items', [])
            if not items:
                return create_response(404, {'error': 'Document not found'})
            
            # Obtener el documento más reciente
            latest_document = items[0]
            s3_key = latest_document['s3_key']

            # Crear cliente local s3
            s3_client = get_s3_client()
            
            # Descargar archivo de S3
            try:
                s3_response = s3_client.get_object(Bucket=S3_BUCKET, Key=s3_key)
                file_content = s3_response['Body'].read()
                
                # Convertir a base64
                base64_content = base64.b64encode(file_content).decode('utf-8')
                
                return create_response(200, {
                    'user_id': user_id,
                    'document_type': document_type,
                    's3_key': s3_key,
                    'uploaded_at': latest_document['uploaded_at'],
                    'file_content': base64_content
                })
                
            except Exception as e:
                logger.error(f"Error downloading from S3: {str(e)}")
                return create_response(500, {'error': f"S3 error: {str(e)}"})
                
        except ClientError as e:
            logger.error(f"Error querying DynamoDB: {str(e)}")
            return create_response(500, {'error': 'Failed to query document metadata'})
            
    except Exception as e:
        logger.error(f"Error in handle_get_document: {str(e)}")
        return create_response(500, {'error': 'Internal server error'})

def create_response(status_code: int, body: Dict[str, Any]) -> Dict[str, Any]:
    """
    Crea una respuesta HTTP estándar para API Gateway
    """
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        },
        'body': json.dumps(body)
    }
