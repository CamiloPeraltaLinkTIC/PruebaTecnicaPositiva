# backend/lambdas/tests/test_handler_simple.py
import pytest
import json
import base64
import os
from unittest.mock import patch, MagicMock
from moto import mock_s3, mock_dynamodb
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
import boto3

# Configurar credenciales mock
os.environ['AWS_ACCESS_KEY_ID'] = 'testing'
os.environ['AWS_SECRET_ACCESS_KEY'] = 'testing'
os.environ['AWS_SECURITY_TOKEN'] = 'testing'
os.environ['AWS_SESSION_TOKEN'] = 'testing'
os.environ['AWS_DEFAULT_REGION'] = 'us-east-1'


@pytest.fixture
def sample_pdf_content():
    """Contenido de PDF de prueba en base64"""
    pdf_content = b'%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n200\n%%EOF'
    return base64.b64encode(pdf_content).decode('utf-8')

class TestUploadDocument:
    """Pruebas para la funcionalidad de subida de documentos"""
    
    @mock_s3
    @mock_dynamodb
    def test_upload_valid_document(self, sample_pdf_content):
        """Prueba subida exitosa de documento válido"""
        # Importar después de configurar moto
        from lambda_function import lambda_handler
        
        # Crear recursos AWS mock
        s3 = boto3.client('s3', region_name='us-east-1')
        s3.create_bucket(Bucket='user-documents')
        
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        table = dynamodb.create_table(
            TableName='user_documents',
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'uploaded_at', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'uploaded_at', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        event = {
            'httpMethod': 'POST',
            'path': '/documents',
            'body': json.dumps({
                'user_id': '123',
                'document_type': 'cedula',
                'file_content': sample_pdf_content
            })
        }
        
        response = lambda_handler(event, None)
        
        assert response['statusCode'] == 200
        body = json.loads(response['body'])
        assert body['message'] == 'Document uploaded successfully'
        assert body['user_id'] == '123'
        assert body['document_type'] == 'cedula'
        assert 's3_key' in body
        
        # Verificar que el archivo se subió a S3
        s3_objects = s3.list_objects_v2(Bucket='user-documents')
        assert s3_objects['KeyCount'] == 1
        
        # Verificar que se guardó metadata en DynamoDB
        items = table.scan()['Items']
        assert len(items) == 1
        assert items[0]['user_id'] == '123'
        assert items[0]['document_type'] == 'cedula'
    
    def test_upload_missing_fields(self):
        """Prueba subida con campos faltantes"""
        from lambda_function import lambda_handler
        
        test_cases = [
            {'user_id': '123', 'document_type': 'cedula'},  # Falta file_content
            {'user_id': '123', 'file_content': 'base64'},     # Falta document_type
            {'document_type': 'cedula', 'file_content': 'base64'},  # Falta user_id
        ]
        
        for body in test_cases:
            event = {
                'httpMethod': 'POST',
                'path': '/documents',
                'body': json.dumps(body)
            }
            
            response = lambda_handler(event, None)
            assert response['statusCode'] == 400
            response_body = json.loads(response['body'])
            assert 'error' in response_body
            assert 'Missing required field' in response_body['error']
    
    @mock_s3
    @mock_dynamodb
    def test_upload_invalid_base64(self):
        """Prueba subida con contenido base64 inválido"""
        from lambda_function import lambda_handler
        
        # Crear recursos AWS mock
        s3 = boto3.client('s3', region_name='us-east-1')
        s3.create_bucket(Bucket='user-documents')
        
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        dynamodb.create_table(
            TableName='user_documents',
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'uploaded_at', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'uploaded_at', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        event = {
            'httpMethod': 'POST',
            'path': '/documents',
            'body': json.dumps({
                'user_id': '123',
                'document_type': 'cedula',
                'file_content': 'invalid base64 content with spaces'
            })
        }
        
        response = lambda_handler(event, None)
        assert response['statusCode'] == 400
        response_body = json.loads(response['body'])
        assert 'error' in response_body
        assert 'valid base64' in response_body['error']
    
    def test_upload_empty_content(self):
        """Prueba subida con contenido vacío"""
        from lambda_function import lambda_handler
        
        event = {
            'httpMethod': 'POST',
            'path': '/documents',
            'body': json.dumps({
                'user_id': '123',
                'document_type': 'cedula',
                'file_content': base64.b64encode(b'').decode('utf-8')
            })
        }
        
        response = lambda_handler(event, None)
        assert response['statusCode'] == 400
        response_body = json.loads(response['body'])
        assert 'error' in response_body
        assert 'cannot be empty' in response_body['error']
    
    def test_upload_invalid_json(self):
        """Prueba subida con JSON inválido"""
        from lambda_function import lambda_handler
        
        event = {
            'httpMethod': 'POST',
            'path': '/documents',
            'body': 'invalid-json'
        }
        
        response = lambda_handler(event, None)
        assert response['statusCode'] == 400
        response_body = json.loads(response['body'])
        assert 'error' in response_body
        assert 'Invalid JSON' in response_body['error']

class TestGetDocument:
    """Pruebas para la funcionalidad de consulta de documentos"""
    
    @mock_s3
    @mock_dynamodb
    def test_get_existing_document(self, sample_pdf_content):
        """Prueba consulta exitosa de documento existente"""
        from lambda_function import lambda_handler
        
        # Crear recursos AWS mock
        s3 = boto3.client('s3', region_name='us-east-1')
        s3.create_bucket(Bucket='user-documents')
        
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        table = dynamodb.create_table(
            TableName='user_documents',
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'uploaded_at', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'uploaded_at', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        # Preparar datos de prueba
        user_id = '123'
        document_type = 'cedula'
        s3_key = f"{user_id}/2024-01-01_12-00-00_{document_type}.pdf"
        
        # Subir archivo a S3
        s3.put_object(
            Bucket='user-documents',
            Key=s3_key,
            Body=base64.b64decode(sample_pdf_content),
            ContentType='application/pdf'
        )
        
        # Guardar metadata en DynamoDB
        table.put_item(
            Item={
                'user_id': user_id,
                'document_type': document_type,
                's3_key': s3_key,
                'uploaded_at': '2024-01-01T12:00:00Z'
            }
        )
        
        # Consultar documento
        event = {
            'httpMethod': 'GET',
            'path': f'/documents/{user_id}/{document_type}',
            'pathParameters': {
                'user_id': user_id,
                'document_type': document_type
            }
        }
        
        response = lambda_handler(event, None)
        
        assert response['statusCode'] == 200
        body = json.loads(response['body'])
        assert body['user_id'] == user_id
        assert body['document_type'] == document_type
        assert body['s3_key'] == s3_key
        assert body['file_content'] == sample_pdf_content
    
    @mock_s3
    @mock_dynamodb
    def test_get_nonexistent_document(self):
        """Prueba consulta de documento inexistente"""
        from lambda_function import lambda_handler
        
        # Crear recursos AWS mock
        s3 = boto3.client('s3', region_name='us-east-1')
        s3.create_bucket(Bucket='user-documents')
        
        dynamodb = boto3.resource('dynamodb', region_name='us-east-1')
        dynamodb.create_table(
            TableName='user_documents',
            KeySchema=[
                {'AttributeName': 'user_id', 'KeyType': 'HASH'},
                {'AttributeName': 'uploaded_at', 'KeyType': 'RANGE'}
            ],
            AttributeDefinitions=[
                {'AttributeName': 'user_id', 'AttributeType': 'S'},
                {'AttributeName': 'uploaded_at', 'AttributeType': 'S'}
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        
        event = {
            'httpMethod': 'GET',
            'path': '/documents/999/pasaporte',
            'pathParameters': {
                'user_id': '999',
                'document_type': 'pasaporte'
            }
        }
        
        response = lambda_handler(event, None)
        
        assert response['statusCode'] == 404
        body = json.loads(response['body'])
        assert 'error' in body
        assert 'not found' in body['error']
    
    def test_get_document_missing_path_params(self):
        """Prueba consulta sin parámetros de ruta"""
        from lambda_function import lambda_handler
        
        event = {
            'httpMethod': 'GET',
            'path': '/documents/',
            'pathParameters': {}
        }
        
        response = lambda_handler(event, None)
        
        assert response['statusCode'] == 400
        body = json.loads(response['body'])
        assert 'error' in body
        assert 'Missing user_id or document_type' in body['error']

class TestLambdaHandler:
    """Pruebas para el handler principal de Lambda"""
    
    def test_invalid_endpoint(self):
        """Prueba endpoint no válido"""
        from lambda_function import lambda_handler
        
        event = {
            'httpMethod': 'GET',
            'path': '/invalid-endpoint'
        }
        
        response = lambda_handler(event, None)
        
        assert response['statusCode'] == 404
        body = json.loads(response['body'])
        assert 'error' in body
        assert 'not found' in body['error']
    
    def test_response_headers(self):
        """Prueba que las respuestas incluyan headers correctos"""
        from lambda_function import lambda_handler
        
        event = {
            'httpMethod': 'POST',
            'path': '/documents',
            'body': json.dumps({
                'user_id': '123',
                'document_type': 'cedula',
                'file_content': 'dGVzdA=='  # "test" en base64
            })
        }
        
        response = lambda_handler(event, None)
        
        assert 'headers' in response
        assert response['headers']['Content-Type'] == 'application/json'
        assert response['headers']['Access-Control-Allow-Origin'] == '*'
        assert 'Access-Control-Allow-Methods' in response['headers']
        assert 'Access-Control-Allow-Headers' in response['headers']
