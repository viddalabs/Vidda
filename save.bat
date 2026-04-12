@echo off
echo [VIDDA GIT] Sincronizando con la nube...
git pull origin main --rebase
set /p msg="Mensaje de commit (opcional, Enter para 'Update'): "
if "%msg%"=="" set msg=Update Vidda App
git add .
git commit -m "%msg%"
echo [VIDDA GIT] Subiendo cambios...
git push origin main
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] No se pudo subir a GitHub. 
    echo Asegurate de tener conexion y haber configurado tus credenciales.
)
pause
