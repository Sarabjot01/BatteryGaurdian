# BatteryGuardian Enhanced Startup Script
# This script will start all services needed for BatteryGuardian with mobile testing features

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

function Get-NetworkIP {
    try {
        $networkAdapter = Get-NetAdapter | Where-Object {$_.Status -eq "Up" -and $_.InterfaceDescription -notlike "*Loopback*" -and $_.InterfaceDescription -notlike "*Virtual*"} | Select-Object -First 1
        if ($networkAdapter) {
            $ipAddress = Get-NetIPAddress -InterfaceIndex $networkAdapter.InterfaceIndex -AddressFamily IPv4 | Where-Object {$_.IPAddress -notlike "169.254.*"} | Select-Object -First 1
            return $ipAddress.IPAddress
        }
    } catch {
        return "Unable to detect"
    }
    return "Unable to detect"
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
        Write-Host "Application will continue with fallback data storage" -ForegroundColor Yellow
    }
} catch {
    Write-Error "Failed to start Redis. Make sure WSL is installed and configured"
    Write-Host "Alternative: Run Redis with Docker: docker run -d -p 6379:6379 redis:6.2" -ForegroundColor Yellow
    Write-Host "Application will continue with fallback data storage" -ForegroundColor Yellow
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

# 3. Get network information for mobile testing
$networkIP = Get-NetworkIP
Write-Host ""
Write-Host "🌐 Network Information:" -ForegroundColor Cyan
Write-Host "   Local IP: $networkIP" -ForegroundColor White
Write-Host "   For mobile testing: http://$networkIP:3000" -ForegroundColor Yellow

# 4. Start the application using concurrently
Write-Status "Starting BatteryGuardian application..."
Write-Host ""
Write-Host "🎯 Access Points:" -ForegroundColor Cyan
Write-Host "   🖥️  Desktop:     http://localhost:3000" -ForegroundColor White
Write-Host "   📱 Mobile:      http://$networkIP:3000" -ForegroundColor White
Write-Host "   🛠️  Server API:  http://localhost:5000" -ForegroundColor White
Write-Host "   ❤️  Health:     http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "📱 Mobile Testing Instructions:" -ForegroundColor Cyan
Write-Host "   1. Connect mobile device to same WiFi network" -ForegroundColor White
Write-Host "   2. Open browser and navigate to: http://$networkIP:3000" -ForegroundColor White
Write-Host "   3. Click '📱 Mobile' button for mobile-optimized UI" -ForegroundColor White
Write-Host "   4. Click '🧪 Tests' button to run comprehensive tests" -ForegroundColor White
Write-Host "   5. Test PWA installation (install button in address bar)" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Testing Features:" -ForegroundColor Cyan
Write-Host "   • Real Battery API (Chrome/Edge only)" -ForegroundColor White
Write-Host "   • Performance monitoring" -ForegroundColor White
Write-Host "   • Network connectivity tests" -ForegroundColor White
Write-Host "   • Cross-browser compatibility" -ForegroundColor White
Write-Host "   • Touch and mobile responsiveness" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Available Views:" -ForegroundColor Cyan
Write-Host "   📱 Mobile Dashboard - Mobile-first responsive UI" -ForegroundColor White
Write-Host "   🖥️  Desktop Dashboard - Traditional desktop layout" -ForegroundColor White
Write-Host "   🧪 Test Suite - Comprehensive testing interface" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Start both server and client
npm run start:dev
