@echo off
chcp 65001 >nul
title Goc Hoc Vui Cua Khang - VieNeu-TTS Ngoc Huyen Server
cd /d "%~dp0"
echo ============================================================
echo   GOC HOC VUI CUA KHANG (Giong Ngoc Huyen - VieNeu-TTS v3)
echo   - Tren may tinh nay: http://localhost:8088
echo   - Tren may tinh bang (cung Wi-Fi): xem IPv4 ben duoi
echo ============================================================
for /f "tokens=2 delims=: " %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  echo   Mo tren may tinh bang: http://%%a:8088
)
echo.
echo Dang khoi dong may chu VieNeu-TTS... (Dong cua so nay de tat)
start "" "http://localhost:8088"
python -u server.py 8088
pause
