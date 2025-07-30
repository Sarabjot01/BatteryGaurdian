# BatteryGuardian Setup Script for Windows with WSL
# Run this in PowerShell as Administrator

Write-Host "🔋 Setting up BatteryGuardian Project (Windows + WSL)" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan

# Function to print colored output
function Write-Status {
    param($Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param($Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param($Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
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

# 1. Install Node.js dependencies
Write-Status "Installing Node.js dependencies..."

# Install root dependencies
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Success "Root dependencies installed"
} else {
    Write-Error "Failed to install root dependencies"
    exit 1
}

# Install client dependencies
Set-Location client
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Success "Client dependencies installed"
} else {
    Write-Error "Failed to install client dependencies"
    exit 1
}

Set-Location ..\server
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Success "Server dependencies installed"
} else {
    Write-Error "Failed to install server dependencies"
    exit 1
}

Set-Location ..

# 2. Setup Python environment for ML
Write-Status "Setting up Python ML environment..."
Set-Location ml

if (-not (Test-Path "venv")) {
    python -m venv venv
    Write-Success "Python virtual environment created"
} else {
    Write-Warning "Virtual environment already exists"
}

# Activate virtual environment and install dependencies
.\venv\Scripts\Activate.ps1
python.exe -m pip install --upgrade pip
pip install -r requirements.txt
Write-Success "Python dependencies installed"

# 3. Train ML model
Write-Status "Training ML model..."
Set-Location train
python train_model.py

# 4. Convert model to TensorFlow.js
Write-Status "Converting model to TensorFlow.js format..."
try {
    tensorflowjs_converter --input_format=tf_saved_model battery_model ..\models\battery_model
    Write-Success "Model converted successfully"
} catch {
    Write-Error "Failed to convert model. Make sure tensorflowjs is installed"
}

Set-Location ..\..

# 5. Create necessary directories
Write-Status "Creating necessary directories..."
New-Item -ItemType Directory -Force -Path "ml\models" | Out-Null
New-Item -ItemType Directory -Force -Path "logs" | Out-Null
New-Item -ItemType Directory -Force -Path "client\build" | Out-Null
Write-Success "Directories created"

# 6. Environment setup
Write-Status "Setting up environment files..."
if (-not (Test-Path ".env")) {
    @"
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_change_in_production
REACT_APP_API_URL=http://localhost:5000
NODE_ENV=development
"@ | Out-File -FilePath ".env" -Encoding UTF8
    Write-Success "Environment file created"
} else {
    Write-Warning "Environment file already exists"
}

# 7. Setup Redis in WSL
Write-Status "Setting up Redis in WSL..."
Write-Host "To setup Redis in WSL, run the following commands in WSL terminal:" -ForegroundColor Yellow
Write-Host ""
Write-Host "wsl sudo apt update" -ForegroundColor Cyan
Write-Host "wsl sudo apt install redis-server -y" -ForegroundColor Cyan
Write-Host "wsl sudo service redis-server start" -ForegroundColor Cyan
Write-Host ""

Write-Success "Setup completed successfully!"
Write-Host ""
Write-Host "🚀 To start the application:" -ForegroundColor Green
Write-Host "   1. Start Redis in WSL: wsl sudo service redis-server start"
Write-Host "   2. Start server: cd server && npm start"
Write-Host "   3. Start client: cd client && npm start"
Write-Host "   4. Or use Docker: docker-compose -f docker/docker-compose.yml up"
Write-Host ""
Write-Host "📊 To run tests:" -ForegroundColor Green
Write-Host "   npm test"
Write-Host ""
Write-Host "🔧 Project structure is ready!" -ForegroundColor Green
