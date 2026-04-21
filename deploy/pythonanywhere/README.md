# Cidade dos Climas - Guia de Deploy no PythonAnywhere

## 📋 Passo a Passo para Deploy

### 1️⃣ **Criar Conta no PythonAnywhere**
- Acesse: https://www.pythonanywhere.com
- Crie uma conta gratuita

### 2️⃣ **Preparar o Projeto Localmente**

#### Primeiro, faça o build do projeto:
```bash
cd jogojavascritp
npm install
npm run build
```

Isso criará a pasta `dist/` com os arquivos otimizados.

### 3️⃣ **Upload via PythonAnywhere Dashboard**

#### Opção A: Via Dashboard (Mais fácil)
1. No PythonAnywhere, vá para **Files** → **Upload a file**
2. Faça upload de **TODO o conteúdo da pasta `dist/`** para `/home/seu-usuario/cidade-climas/`
3. Estrutura final deve ficar assim:
   ```
   /home/seu-usuario/cidade-climas/
   ├── index.html
   ├── assets/
   └── ... (outros arquivos)
   ```

#### Opção B: Via Git (Recomendado para atualizações)
1. Commit seu código no GitHub
2. No PythonAnywhere, abra um **Bash console**
3. Clone o repositório:
   ```bash
   cd ~
   git clone https://github.com/seu-usuario/jogojavascritp.git
   cd jogojavascritp
   npm install
   npm run build
   ```

### 4️⃣ **Configurar Web App**

1. Vá para **Web** → **Add a new web app**
2. Escolha **Manual configuration** (Python 3.10)
3. Configure:
   - **Source code**: `/home/seu-usuario/cidade-climas`
   - **Working directory**: `/home/seu-usuario/cidade-climas`
   - **Virtualenv**: Deixe vazio

### 5️⃣ **Configurar WSGI File**

1. Clique no link do **WSGI configuration file**
2. Apague TODO o conteúdo e substitua por:

```python
# WSGI configuration for Cidade dos Climas Game
# Static file serving for Phaser 3 game

import os

# Path to your static files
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
    
    # Read and serve file
    with open(filepath, 'rb') as f:
        content = f.read()
    
    start_response('200 OK', [
        ('Content-Type', content_type),
        ('Content-Length', str(len(content))),
        ('Cache-Control', 'public, max-age=3600')
    ])
    
    return [content]
```

3. Salve o arquivo

### 6️⃣ **Configurar Static Files**

Na seção **Static files** do PythonAnywhere Web tab:

| URL | Directory |
|-----|-----------|
| `/` | `/home/seu-usuario/cidade-climas/` |

Ou adicione múltiplos paths para melhor performance:

| URL | Directory |
|-----|-----------|
| `/assets/` | `/home/seu-usuario/cidade-climas/assets/` |
| `/src/` | `/home/seu-usuario/cidade-climas/src/` |

### 7️⃣ **Reload do App**

1. Clique no botão verde **Reload** na Web tab
2. Aguarde alguns segundos
3. Acesse: `https://seu-usuario.pythonanywhere.com`

## 🎮 Pronto! Seu jogo está online!

---

## 🔄 Atualizar o Jogo

### Quando fizer alterações:

```bash
# Localmente
npm run build

# Faça upload da pasta dist/ novamente
# OU se estiver usando Git:
git push

# No PythonAnywhere (via Bash console):
cd ~/jogojavascritp
git pull
npm run build

# Depois clique em Reload no PythonAnywhere
```

---

## 🐛 Troubleshooting

### Jogo não carrega:
- Verifique o **Error log** na Web tab
- Confira se os paths no WSGI estão corretos

### Assets não carregam:
- Verifique se a pasta `assets/` está no diretório correto
- Confira as permissões de arquivo

### Jogo lento:
- PythonAnywhere free tier tem recursos limitados
- Considere usar [Vercel](https://vercel.com) ou [Netlify](https://netlify.com) (gratuitos e mais rápidos)

---

## 🚀 Alternativas Melhores (Gratuitas)

### **Vercel** (Recomendado)
```bash
npm install -g vercel
cd jogojavascritp
vercel --prod
```
✅ Mais rápido, HTTPS automático, deploy automático via Git

### **Netlify**
```bash
npm install -g netlify-cli
cd jogojavascritp
netlify deploy --prod --dir=dist
```
✅ Drag & drop deploy, HTTPS automático

### **GitHub Pages**
```bash
npm install -g gh-pages
cd jogojavascritp
npm run build
gh-pages -d dist
```
✅ Gratuito, integrado ao GitHub

---

## 📊 Estrutura Final do Projeto

```
jogojavascritp/
├── dist/                    # Build output (deploy esta pasta)
│   ├── index.html
│   ├── assets/
│   └── src/
├── src/                     # Código fonte
│   ├── main.js
│   ├── config.js
│   ├── scenes/
│   ├── services/
│   └── utils/
├── public/                  # Assets originais
│   └── assets/
├── package.json
├── vite.config.js
└── README.md
```
