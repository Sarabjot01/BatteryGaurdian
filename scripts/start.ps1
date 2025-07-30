# BatteryGuardian Startup Script
# This script will start all services needed for BatteryGuardian

Write-Host "🔋 Starting BatteryGuardian Application" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan

function Write-Status {
    param($Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param($Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Error {
    param($Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Error "Please run this script from the BatteryGuardian root directory"
    exit 1
}

# 1. Start Redis in WSL
Write-Status "Starting Redis in WSL..."
try {
    wsl sudo service redis-server start
    Start-Sleep 2
    $redisTest = wsl redis-cli ping
    if ($redisTest -eq "PONG") {
        Write-Success "Redis is running in WSL"
    } else {
        Write-Error "Failed to start Redis in WSL"
        Write-Host "Please run: wsl sudo apt install redis-server" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Error "Failed to start Redis. Make sure WSL is installed and configured"
    Write-Host "Alternative: Run Redis with Docker: docker run -d -p 6379:6379 redis:6.2" -ForegroundColor Yellow
}

# 2. Check if dependencies are installed
Write-Status "Checking dependencies..."
if (-not (Test-Path "node_modules")) {
    Write-Status "Installing root dependencies..."
    npm install
}

if (-not (Test-Path "client\node_modules")) {
    Write-Status "Installing client dependencies..."
    Set-Location client
    npm install
    Set-Location ..
}

if (-not (Test-Path "server\node_modules")) {
    Write-Status "Installing server dependencies..."
    Set-Location server
    npm install
    Set-Location ..
}

# 3. Start the application using concurrently
Write-Status "Starting BatteryGuardian application..."
Write-Host "Opening terminals for server and client..." -ForegroundColor Yellow
Write-Host "Server will be available at: http://localhost:5000" -ForegroundColor Green
Write-Host "Client will be available at: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow

# Start both server and client
npm run start:dev
