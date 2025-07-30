#!/bin/bash

echo "🔋 Setting up BatteryGuardian Project"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running on WSL
if grep -qi microsoft /proc/version; then
    print_status "Detected WSL environment"
    WSL_ENV=true
else
    WSL_ENV=false
fi

# 1. Setup Python environment for ML
print_status "Setting up Python ML environment..."
cd ml
if [ ! -d "venv" ]; then
    python3 -m venv venv
    print_success "Python virtual environment created"
else
    print_warning "Virtual environment already exists"
fi

# Activate virtual environment and install dependencies
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
print_success "Python dependencies installed"

# 2. Train ML model
print_status "Training ML model..."
cd train
python train_model.py

# 3. Convert model to TensorFlow.js
print_status "Converting model to TensorFlow.js format..."
if command -v tensorflowjs_converter &> /dev/null; then
    tensorflowjs_converter --input_format=tf_saved_model battery_model ../models/battery_model
    print_success "Model converted successfully"
else
    print_error "tensorflowjs_converter not found. Please install tensorflowjs"
fi

cd ../..

# 4. Install Node.js dependencies
print_status "Installing Node.js dependencies..."

# Install root dependencies
npm install
print_success "Root dependencies installed"

# Install client dependencies
cd client
npm install
print_success "Client dependencies installed"

cd ../server
npm install
print_success "Server dependencies installed"

cd ..

# 5. Setup Redis (WSL specific)
if [ "$WSL_ENV" = true ]; then
    print_status "Setting up Redis for WSL..."
    
    # Check if Redis is installed
    if ! command -v redis-server &> /dev/null; then
        print_status "Installing Redis..."
        sudo apt update
        sudo apt install redis-server -y
        print_success "Redis installed"
    else
        print_warning "Redis already installed"
    fi
    
    # Start Redis
    print_status "Starting Redis server..."
    sudo service redis-server start
    
    # Test Redis connection
    if redis-cli ping &> /dev/null; then
        print_success "Redis is running and accessible"
    else
        print_error "Failed to connect to Redis"
    fi
else
    print_warning "Not running on WSL. Please ensure Redis is available via Docker or local installation"
fi

# 6. Create necessary directories
print_status "Creating necessary directories..."
mkdir -p ml/models
mkdir -p logs
mkdir -p client/build
print_success "Directories created"

# 7. Environment setup
print_status "Setting up environment files..."
if [ ! -f ".env" ]; then
    cp .env.example .env 2>/dev/null || echo "REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_change_in_production
REACT_APP_API_URL=http://localhost:5000
NODE_ENV=development" > .env
    print_success "Environment file created"
else
    print_warning "Environment file already exists"
fi

print_success "Setup completed successfully!"
echo ""
echo "🚀 To start the application:"
echo "   1. Start Redis: sudo service redis-server start (WSL) or docker run -d -p 6379:6379 redis:6.2"
echo "   2. Start server: cd server && npm start"
echo "   3. Start client: cd client && npm start"
echo "   4. Or use Docker: docker-compose -f docker/docker-compose.yml up"
echo ""
echo "📊 To run tests:"
echo "   npm test"
echo ""
echo "🔧 Project structure is ready!"
