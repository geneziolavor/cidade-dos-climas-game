@echo off
REM Script para build e deploy automatizado (Windows)
REM Execute: deploy\build.bat

echo.
echo ================================
echo CIDADE DOS CLIMAS - DEPLOY
echo ================================
echo.

REM Step 1: Install dependencies
echo Instalando dependencias...
call npm install

REM Step 2: Build
echo.
echo Fazendo build do projeto...
call npm run build

REM Step 3: Check if dist exists
if not exist "dist" (
    echo ERRO: Pasta dist/ nao foi criada!
    pause
    exit /b 1
)

echo.
echo Build concluido com sucesso!
echo.

REM Step 4: Create deploy zip
echo Criando zip para upload...
cd dist
powershell Compress-Archive -Path * -DestinationPath ..\cidade-climas-deploy.zip -Force
cd ..

echo.
echo ===================================
echo ZIP criado: cidade-climas-deploy.zip
echo ===================================
echo.
echo Proximos passos:
echo 1. Acesse PythonAnywhere.com
echo 2. Faca upload do arquivo cidade-climas-deploy.zip
echo 3. Extraia para /home/seu-usuario/cidade-climas/
echo 4. Configure o Web App (veja deploy/pythonanywhere/README.md)
echo 5. Clique em Reload!
echo.
echo Ou use alternativas melhores:
echo - Vercel:    npx vercel --prod
echo - Netlify:   npx netlify deploy --prod --dir=dist
echo - GitHub:    npx gh-pages -d dist
echo.
pause
