# BatteryGuardian Startup Script
Write-Host "🔋 Starting BatteryGuardian Application..." -ForegroundColor Green

# Check if Redis is running
Write-Host "📡 Checking Redis connection..." -ForegroundColor Yellow
try {
    $redisTest = wsl redis-cli ping 2>$null
    if ($redisTest -eq "PONG") {
        Write-Host "✅ Redis is running!" -ForegroundColor Green
    } else {
        Write-Host "❌ Redis not responding. Starting Redis..." -ForegroundColor Red
        wsl sudo service redis-server start
        Start-Sleep 3
        $redisTest = wsl redis-cli ping 2>$null
        if ($redisTest -eq "PONG") {
            Write-Host "✅ Redis started successfully!" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to start Redis. Please check WSL setup." -ForegroundColor Red
            exit 1
        }
    }
} catch {
    Write-Host "❌ Error checking Redis: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Kill any existing processes on ports 3000 and 5000
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowTitle -like "*3000*" -or $_.MainWindowTitle -like "*5000*"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Get network IP for mobile testing
$networkIP = (Get-NetIPConfiguration | Where-Object {$_.NetAdapter.Status -eq "Up" -and $_.IPv4Address}).IPv4Address.IPAddress | Select-Object -First 1
if ($networkIP) {
    Write-Host "🌐 Network IP detected: $networkIP" -ForegroundColor Cyan
} else {
    $networkIP = "localhost"
    Write-Host "🌐 Using localhost (network IP not detected)" -ForegroundColor Yellow
}

# Start the server in background
Write-Host "🚀 Starting server on port 5000..." -ForegroundColor Yellow
$serverCommand = "cd '$PWD\server'; Write-Host 'Starting BatteryGuardian Server...' -ForegroundColor Cyan; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $serverCommand -WindowStyle Normal

# Wait for server to start
Start-Sleep 5

# Start the client
Write-Host "🎨 Starting client on port 3000..." -ForegroundColor Yellow
$clientCommand = "cd '$PWD\client'; Write-Host 'Starting BatteryGuardian Client...' -ForegroundColor Magenta; npm start"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $clientCommand -WindowStyle Normal

# Wait for both to start
Start-Sleep 8

Write-Host "`n🎉 BatteryGuardian is starting up!" -ForegroundColor Green
Write-Host "📊 Desktop Client: http://localhost:3000" -ForegroundColor Cyan
Write-Host "📱 Mobile Access: http://${networkIP}:3000" -ForegroundColor Magenta
Write-Host "🔧 Server API: http://localhost:5000" -ForegroundColor Cyan
Write-Host "📡 Redis: Running in WSL" -ForegroundColor Cyan
Write-Host "`n📋 Available Views:" -ForegroundColor Yellow
Write-Host "   🖥️  Desktop Dashboard - Full-featured desktop interface" -ForegroundColor White
Write-Host "   📱 Mobile Dashboard - Touch-optimized mobile interface" -ForegroundColor White
Write-Host "   🧪 Testing Suite - Comprehensive device testing" -ForegroundColor White
Write-Host "`n⚡ The applications should open automatically in a few seconds..." -ForegroundColor Yellow

# Optional: Open browser
Start-Sleep 5
Start-Process "http://localhost:3000"

Write-Host "`n🔋 BatteryGuardian Desktop & Mobile Ready!" -ForegroundColor Green
