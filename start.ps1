# Focus PMS Staff Portal Startup Script

Write-Host "🚀 Starting Focus PMS Staff Portal..." -ForegroundColor Cyan
Write-Host ""

# Check if backend is already running
$backendProcess = Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue
if ($backendProcess) {
    Write-Host "⚠️  Backend already running on port 4000" -ForegroundColor Yellow
} else {
    Write-Host "📦 Starting Backend (TypeScript)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run dev" -WindowStyle Normal
    Start-Sleep -Seconds 3
}

# Check if frontend is already running
$frontendProcess = Get-NetTCPConnection -LocalPort 3002 -ErrorAction SilentlyContinue
if ($frontendProcess) {
    Write-Host "⚠️  Frontend already running on port 3002" -ForegroundColor Yellow
} else {
    Write-Host "🎨 Starting Frontend (React + Vite)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev" -WindowStyle Normal
    Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "✅ Focus PMS Staff Portal is starting!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Backend API: http://localhost:4000" -ForegroundColor Cyan
Write-Host "🌐 Frontend UI: http://localhost:3002" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
