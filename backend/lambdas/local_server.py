#!/usr/bin/env python3
"""
Servidor local para probar las funciones Lambda
Simula el comportamiento de API Gateway
"""
import json
import os
from flask import Flask, request, jsonify
from lambda_function import lambda_handler

# Configurar variables de entorno para desarrollo local
os.environ['AWS_ACCESS_KEY_ID'] = 'testing'
os.environ['AWS_SECRET_ACCESS_KEY'] = 'testing'
os.environ['AWS_SECURITY_TOKEN'] = 'testing'
os.environ['AWS_SESSION_TOKEN'] = 'testing'
os.environ['AWS_DEFAULT_REGION'] = 'us-east-1'

app = Flask(__name__)

def create_api_gateway_event(http_method, path, body=None, path_params=None):
    """Convierte una petición Flask a un evento de API Gateway"""
    return {
        'httpMethod': http_method,
        'path': path,
        'body': json.dumps(body) if body else None,
        'pathParameters': path_params or {},
        'headers': dict(request.headers),
        'queryStringParameters': dict(request.args) or None
    }

@app.route('/documents', methods=['POST'])
def upload_document():
    """Endpoint para subir documentos"""
    try:
        body = request.get_json()
        event = create_api_gateway_event('POST', '/documents', body)
        
        response = lambda_handler(event, None)
        
        return jsonify(json.loads(response['body'])), response['statusCode']
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/documents/<user_id>/<document_type>', methods=['GET'])
def get_document(user_id, document_type):
    """Endpoint para obtener documentos"""
    try:
        path_params = {
            'user_id': user_id,
            'document_type': document_type
        }
        event = create_api_gateway_event('GET', f'/documents/{user_id}/{document_type}', path_params=path_params)
        
        response = lambda_handler(event, None)
        
        return jsonify(json.loads(response['body'])), response['statusCode']
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Endpoint de salud del servidor"""
    return jsonify({'status': 'ok', 'message': 'Backend funcionando correctamente'}), 200

@app.route('/', methods=['GET'])
def root():
    """Endpoint raíz con información de la API"""
    return jsonify({
        'message': 'Plataforma Pensionados - Backend API',
        'version': '1.0.0',
        'endpoints': {
            'POST /documents': 'Subir documento',
            'GET /documents/{user_id}/{document_type}': 'Obtener documento',
            'GET /health': 'Estado del servidor'
        }
    }), 200

if __name__ == '__main__':
    print("🚀 Iniciando servidor backend...")
    print("📡 API disponible en: http://localhost:5000")
    print("🔗 Endpoints disponibles:")
    print("   POST /documents - Subir documento")
    print("   GET /documents/{user_id}/{document_type} - Obtener documento")
    print("   GET /health - Estado del servidor")
    print("   GET / - Información de la API")
    print()
    
    app.run(host='0.0.0.0', port=5000, debug=True)
