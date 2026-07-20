@echo off
chcp 65001 >nul
setlocal

echo ========================================
echo PUBLICAR ROTINA NO GITHUB
echo ========================================
echo.
echo Antes de continuar, crie um repositorio VAZIO no GitHub.
echo Nao marque README, .gitignore ou licenca na criacao.
echo Depois copie a URL HTTPS, por exemplo:
echo https://github.com/SEU-USUARIO/rotina.git
echo.
set /p REPO_URL=Cole a URL HTTPS do repositorio: 

if "%REPO_URL%"=="" (
  echo URL nao informada.
  pause
  exit /b 1
)

where git >nul 2>nul
if errorlevel 1 (
  echo Git nao foi encontrado neste computador.
  echo Instale o Git for Windows ou use o GitHub Desktop.
  pause
  exit /b 1
)

if not exist .git (
  git init
)

git add .
git commit -m "Publica ROTINA v1.0"
git branch -M main

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin "%REPO_URL%"
) else (
  git remote set-url origin "%REPO_URL%"
)

echo.
echo O GitHub pode abrir o navegador para voce entrar na sua conta.
git push -u origin main
if errorlevel 1 (
  echo.
  echo Nao foi possivel publicar. Confira a URL e a autenticacao.
  pause
  exit /b 1
)

echo.
echo Projeto enviado com sucesso.
echo Agora abra o repositorio no GitHub e va em:
echo Settings ^> Pages ^> Source: GitHub Actions
echo Depois abra a aba Actions para acompanhar a publicacao.
pause
