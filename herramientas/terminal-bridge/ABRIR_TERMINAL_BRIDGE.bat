@echo off
REM Lanzador de terminal-bridge para Windows.
REM Arranca el puente escuchando en 127.0.0.1 con la raiz del proyecto.

setlocal

REM Ir a la raiz del proyecto (dos niveles arriba de este script).
set "AQUI=%~dp0"
pushd "%AQUI%..\.." >nul
set "RAIZ=%CD%"
popd >nul

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js no esta instalado o no esta en el PATH.
  echo Instala Node.js desde https://nodejs.org y vuelve a intentarlo.
  pause
  exit /b 1
)

echo Arrancando terminal-bridge desde: %RAIZ%
node "%AQUI%terminal-bridge.js" --root "%RAIZ%" %*

endlocal
pause