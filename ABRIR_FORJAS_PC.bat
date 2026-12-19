@echo off
setlocal EnableExtensions
rem Lanzador de Forjas PC para Windows (equivalente a ABRIR_FORJAS_PC.sh).
for %%I in ("%~dp0..") do set "BASE=%%~fI"
set "PUBLIFORGE=%~dp0PubliForge"
if not exist "%PUBLIFORGE%\" set "PUBLIFORGE=%BASE%\PubliForge"

where node >nul 2>nul || (echo No encuentro Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este lanzador. & pause & exit /b 1)
if not exist "%PUBLIFORGE%\" (echo No encuentro la carpeta PubliForge junto a Mar_de_Vidrio: %PUBLIFORGE% & pause & exit /b 1)
if not exist "%PUBLIFORGE%\node_modules\" (echo Faltan las dependencias de PubliForge. En esa carpeta ejecuta una vez: npm install & pause & exit /b 1)
if not exist "%PUBLIFORGE%\dist\index.html" (echo Falta la version compilada de PubliForge. En esa carpeta ejecuta una vez: npm run build & pause & exit /b 1)
if not exist "%PUBLIFORGE%\dist-mdv\forjas-mdv.js" (echo Faltan las forjas compiladas para Mar de Vidrio. En la carpeta PubliForge ejecuta una vez: npm run build & pause & exit /b 1)

rem Puente de terminal: se arranca solo si no esta ya vivo (portable, sin servicio del sistema).
set "PUENTE=%BASE%\herramientas\terminal-bridge\terminal-bridge.js"
if exist "%PUENTE%" (
  netstat -ano | findstr /R /C:":4321 .*LISTENING" >nul || (
    start "terminal-bridge" /min cmd /c "node "%PUENTE%" --root "%BASE%" --puerto 4321"
  )
)

rem Puerto: 4177 si esta libre; si no, el primero libre hasta 4190.
set "PUERTO=4177"
:buscar
netstat -ano | findstr /R /C:":%PUERTO% .*LISTENING" >nul && (
  set /a PUERTO+=1
  if %PUERTO% GTR 4190 (echo No hay ningun puerto libre entre 4177 y 4190. & pause & exit /b 1)
  goto buscar
)
if not "%PUERTO%"=="4177" echo El puerto 4177 esta ocupado; uso el %PUERTO%.

set "URL=http://127.0.0.1:%PUERTO%/mar-de-vidrio/Mar_de_Vidrio.html?forjas-pc=1"
start "PubliForge (cierra esta ventana para parar el servidor)" /D "%PUBLIFORGE%" cmd /c "set NODE_ENV=production&& set PORT=%PUERTO%&& node --import tsx server.ts"

rem Espera a que el servidor responda (hasta ~15 s) y abre el navegador.
powershell -NoProfile -Command "for($i=0;$i -lt 75;$i++){try{Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:%PUERTO%/api/ai/providers' -TimeoutSec 2 | Out-Null; exit 0}catch{Start-Sleep -Milliseconds 200}}; exit 1"
if errorlevel 1 (echo PubliForge no respondio en el puerto %PUERTO%. & pause & exit /b 1)
start "" "%URL%"
