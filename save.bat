@echo off
set /p msg="Mensaje de commit (opcional, Enter para 'Update'): "
if "%msg%"=="" set msg=Update Vidda App

echo [VIDDA GIT] Guardando cambios locales...
git add .
git commit -m "%msg%"

echo [VIDDA GIT] Trayendo cambios de la nube...
git pull origin main --rebase

echo [VIDDA GIT] Subiendo todo a GitHub...
git push origin main

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ALERTA] Hubo un problema al subir. Revisa los mensajes de arriba.
)
pause
