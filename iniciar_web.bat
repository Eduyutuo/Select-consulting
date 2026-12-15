@echo off
cd /d "%~dp0"
echo Iniciando pagina web de Select Consulting...
echo Abre tu navegador en: http://localhost:8080
python -m http.server 8080
pause
