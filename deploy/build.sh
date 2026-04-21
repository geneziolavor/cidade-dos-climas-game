#!/bin/bash
# Script para build e deploy automatizado
# Execute: bash deploy/build.sh

echo "🎮 ===== CIDADE DOS CLIMAS - DEPLOY ====="
echo ""

# Step 1: Install dependencies
echo "📦 Instalando dependências..."
npm install

# Step 2: Build
echo ""
echo "🔨 Fazendo build do projeto..."
npm run build

# Step 3: Check if dist exists
if [ ! -d "dist" ]; then
    echo "❌ ERRO: Pasta dist/ não foi criada!"
    exit 1
fi

echo ""
echo "✅ Build concluído com sucesso!"
echo ""

# Step 4: Show deploy options
echo "🚀 Opções de Deploy:"
echo ""
echo "1️⃣  PythonAnywhere (manual upload)"
echo "   📁 Pasta gerada: dist/"
echo "   📤 Faça upload do conteúdo de dist/ para /home/seu-usuario/cidade-climas/"
echo ""
echo "2️⃣  Vercel (recomendado)"
echo "   🌐 Execute: npx vercel --prod"
echo ""
echo "3️⃣  Netlify"
echo "   🌐 Execute: npx netlify deploy --prod --dir=dist"
echo ""
echo "4️⃣  GitHub Pages"
echo "   🌐 Execute: npx gh-pages -d dist"
echo ""

# Step 5: Create deploy zip
echo "📦 Criando zip para upload..."
cd dist
zip -r ../cidade-climas-deploy.zip .
cd ..

echo ""
echo "✅ Zip criado: cidade-climas-deploy.zip"
echo ""
echo "🎉 Deploy pronto!"
echo ""
echo "📋 Próximos passos:"
echo "   1. Acesse PythonAnywhere.com"
echo "   2. Faça upload do arquivo cidade-climas-deploy.zip"
echo "   3. Extraia para /home/seu-usuario/cidade-climas/"
echo "   4. Configure o Web App (veja deploy/pythonanywhere/README.md)"
echo "   5. Clique em Reload!"
echo ""
