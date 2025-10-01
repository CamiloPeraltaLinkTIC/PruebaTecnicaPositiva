# backend/lambdas/setup_local.py
"""
Script para configurar el entorno local de AWS con moto
Simula la creación de recursos S3 y DynamoDB necesarios
"""
import boto3
from moto import mock_s3, mock_dynamodb

def setup_local_aws():
    """Configura recursos AWS locales para desarrollo y testing"""
    
    with mock_s3():
        # Crear bucket S3
        s3 = boto3.client('s3', region_name='us-east-1')
        s3.create_bucket(Bucket='user-documents')
        print("✅ Bucket S3 'user-documents' creado")
    
    with mock_dynamodb():
        # Crear tabla DynamoDB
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
        print("✅ Tabla DynamoDB 'user_documents' creada")
    
    print("\n🎉 Entorno AWS local configurado correctamente!")
    print("Puedes ejecutar las pruebas con: pytest")

if __name__ == "__main__":
    setup_local_aws()
