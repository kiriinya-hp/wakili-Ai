@echo off
setlocal
cd /d "%~dp0"

set "PORT=3050"

echo ==================================================
echo   WakiliAI - Kenya ^& EAC Advocate AI Platform
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH. Please install Node.js 20+ and retry.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Starting WakiliAI on http://localhost:%PORT% ...
echo (Using dedicated port %PORT% so it does not conflict with apps on port 3000)
echo (Tip: Add GEMINI_API_KEY or OPENAI_API_KEY to .env.local for live LLM synthesis)
echo.

start /b powershell -NoProfile -Command "$i=0; while($i -lt 60){ try{ $c=New-Object Net.Sockets.TcpClient('127.0.0.1',%PORT%); $c.Close(); Start-Process 'http://localhost:%PORT%'; break } catch { Start-Sleep -Milliseconds 500; $i++ } }"
call npm run dev -- -p %PORT%
