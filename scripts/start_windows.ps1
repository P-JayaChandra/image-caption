# VisionSpeak Windows Launcher (PowerShell)
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Starting VisionSpeak AI (100% Offline Mode)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Write-Host "[1/2] Starting Python FastAPI Backend on port 8000..." -ForegroundColor Green
$pythonJob = Start-Job -ScriptBlock { python -m visionspeak.api.app }

Write-Host "[2/2] Starting React Vite Frontend on port 5173..." -ForegroundColor Green
Set-Location frontend
npm run dev
