# WSGI configuration for Cidade dos Climas Game
# Static file serving for Phaser 3 game
# Cole este arquivo em /var/www/seu-usuario_pythonanywhere_com_wsgi.py

import os

# Path to your static files
# ATENÇÃO: Altere para seu username do PythonAnywhere
STATIC_DIR = '/home/seu-usuario/cidade-climas'

def application(environ, start_response):
    """Simple WSGI application for serving static files"""
    
    path = environ.get('PATH_INFO', '/')
    
    # Determine file path
    if path == '/':
        path = '/index.html'
    
    filepath = os.path.join(STATIC_DIR, path.lstrip('/'))
    
    # Check if file exists
    if not os.path.exists(filepath):
        start_response('404 Not Found', [('Content-Type', 'text/html')])
        return [b'<h1>404 - File Not Found</h1>']
    
    # Determine content type
    content_type = 'text/html'
    if path.endswith('.js'):
        content_type = 'application/javascript'
    elif path.endswith('.css'):
        content_type = 'text/css'
    elif path.endswith('.png'):
        content_type = 'image/png'
    elif path.endswith('.jpg') or path.endswith('.jpeg'):
        content_type = 'image/jpeg'
    elif path.endswith('.json'):
        content_type = 'application/json'
    elif path.endswith('.wav'):
        content_type = 'audio/wav'
    elif path.endswith('.mp3'):
        content_type = 'audio/mpeg'
    elif path.endswith('.svg'):
        content_type = 'image/svg+xml'
    elif path.endswith('.html'):
        content_type = 'text/html'
    
    # Read and serve file
    with open(filepath, 'rb') as f:
        content = f.read()
    
    start_response('200 OK', [
        ('Content-Type', content_type),
        ('Content-Length', str(len(content))),
        ('Cache-Control', 'public, max-age=3600')
    ])
    
    return [content]
