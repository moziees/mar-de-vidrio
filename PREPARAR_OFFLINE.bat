@echo off
setlocal
where py >nul 2>nul && (py -3 distribucion\preparar_vendor.py & pause & exit /b %errorlevel%)
python distribucion\preparar_vendor.py
pause
