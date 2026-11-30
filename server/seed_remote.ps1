$ErrorActionPreference = "Stop"

# Require DATABASE_URL from environment or prompt safely (no hardcoded credentials)
if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    $env:DATABASE_URL = Read-Host "Enter PostgreSQL DATABASE_URL"
}
if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    Write-Error "DATABASE_URL cannot be empty."
    exit 1
}

Write-Host "Connecting to Remote Database..." -ForegroundColor Cyan

# Use the virtual environment python directly
$pythonPath = ".\venv\Scripts\python.exe"

if (-not (Test-Path $pythonPath)) {
    Write-Error "Virtual environment not found at $pythonPath"
    exit 1
}

Write-Host "Seeding Categories..." -ForegroundColor Yellow
& $pythonPath seed_categories.py

Write-Host "------------------------------------------"
Write-Host "Success! Categories seeded." -ForegroundColor Green
