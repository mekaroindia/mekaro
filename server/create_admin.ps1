$ErrorActionPreference = "Stop"

# Require DATABASE_URL from environment or prompt safely (no hardcoded credentials)
if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    $env:DATABASE_URL = Read-Host "Enter PostgreSQL DATABASE_URL"
}
if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) {
    Write-Error "DATABASE_URL cannot be empty."
    exit 1
}

Write-Host "Using configured DATABASE_URL..." -ForegroundColor Cyan

# Use the virtual environment python directly
$pythonPath = ".\venv\Scripts\python.exe"

if (-not (Test-Path $pythonPath)) {
    Write-Error "Virtual environment not found at $pythonPath"
    exit 1
}

Write-Host "Installing ALL required packages..." -ForegroundColor Yellow
& $pythonPath -m pip install -r requirements.txt

Write-Host "Running migrations..." -ForegroundColor Yellow
& $pythonPath manage.py migrate

Write-Host "Creating superuser..." -ForegroundColor Green
& $pythonPath manage.py createsuperuser

Write-Host "------------------------------------------"
Write-Host "Success! Login at https://mekaro-backend.onrender.com/admin/" -ForegroundColor Cyan
