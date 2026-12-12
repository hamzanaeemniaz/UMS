# UniPath one-step setup for Windows PowerShell.
# Run from inside the unipath folder:  .\setup-and-run.ps1

Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force

if (-not (Test-Path "src/main.tsx")) {
    Write-Host "ERROR: src/ folder is missing. Copy it from your original project into this folder, then run this script again." -ForegroundColor Red
    exit 1
}

if (-not (Test-Path ".env")) {
    Copy-Item .env.example .env
    Write-Host "Created .env from .env.example (demo mode, no API key needed)." -ForegroundColor Green
}

npm install
if ($LASTEXITCODE -ne 0) { Write-Host "npm install failed. See the error above." -ForegroundColor Red; exit 1 }

npm run lint
npm run dev
