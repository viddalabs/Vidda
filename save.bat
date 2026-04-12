@echo off
set /p msg="Mensaje de commit (opcional, presiona Enter para usar 'Update Vidda App'): "
if "%msg%"=="" set msg=Update Vidda App
git add .
git commit -m "%msg%"
git push origin main
pause
