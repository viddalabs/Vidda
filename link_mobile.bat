set ADB="C:\Users\gquil\AppData\Local\Android\Sdk\platform-tools\adb.exe"
set DEVICE="192.168.1.36:5555"
echo 📱 Vinculando puertos con el movil (%DEVICE%)...
%ADB% -s %DEVICE% reverse tcp:3000 tcp:3000
%ADB% -s %DEVICE% reverse tcp:3002 tcp:3002
echo ✨ Listo. Ahora puedes abrir http://localhost:3000 en tu movil.
pause
