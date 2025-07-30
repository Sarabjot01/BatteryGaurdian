# 🔋 BatteryGuardian

An intelligent battery monitoring system with machine learning predictions and real-time analytics.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8+
- WSL2 with Ubuntu (for Redis)
- Docker (optional)

### 🔧 Setup (Windows + WSL)

1. **Clone and navigate to the project:**
```powershell
cd C:\Users\LENOVO\OneDrive\Documents\BatteryGuardian
```

2. **Run the automated setup:**
```powershell
# Run in PowerShell as Administrator
.\scripts\setup.ps1
```

3. **Manual setup (if needed):**

#### Install Dependencies
```powershell
# Install Node.js dependencies
npm install
cd client && npm install
cd ..\server && npm install
cd ..
```

#### Setup Python ML Environment
```powershell
# Setup Python virtual environment
cd ml
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

#### Train ML Model
```powershell
# Train the battery prediction model
cd train
python train_model.py

# Convert to TensorFlow.js format
tensorflowjs_converter --input_format=tf_saved_model battery_model ..\models\battery_model
cd ..\..
```

#### Setup Redis in WSL
```bash
# In WSL terminal
sudo apt update
sudo apt install redis-server -y
sudo service redis-server start

# Test Redis
redis-cli ping  # Should return PONG
```

## 🏃‍♂️ Running the Application

### Method 1: Using Scripts (Recommended)
```powershell
# Start all services
.\scripts\start.ps1
```

### Method 2: Manual Start
```powershell
# Terminal 1: Start Redis (WSL)
wsl sudo service redis-server start

# Terminal 2: Start Server
cd server
npm start

# Terminal 3: Start Client
cd client
npm start
```

### Method 3: Using Docker
```powershell
# Using Docker Compose
docker-compose -f docker/docker-compose.yml up --build

# Or individual services
docker run -d -p 6379:6379 redis:6.2-alpine
docker-compose -f docker/docker-compose.yml up client server
```

## 📊 Application URLs

- **Client (React):** http://localhost:3000
- **Server (API):** http://localhost:5000
- **Redis:** localhost:6379

## 🧪 Testing

```powershell
# Run all tests
npm test

# Run client tests only
cd client && npm test

# Run server tests only
cd server && npm test

# Run E2E tests
cd tests/e2e && npm test
```

## 🔧 Development Commands

### ML Model Operations
```powershell
# Activate Python environment
cd ml
.\venv\Scripts\Activate.ps1

# Train model
cd train
python train_model.py

# Convert model
tensorflowjs_converter --input_format=tf_saved_model battery_model ..\models\battery_model
```

### Database Operations
```bash
# WSL Redis commands
wsl redis-cli                    # Connect to Redis
wsl redis-cli flushall          # Clear all data
wsl sudo service redis-server restart  # Restart Redis
```

### Docker Operations
```powershell
# Build images
docker-compose -f docker/docker-compose.yml build

# Start services
docker-compose -f docker/docker-compose.yml up

# Stop services
docker-compose -f docker/docker-compose.yml down

# View logs
docker-compose -f docker/docker-compose.yml logs
```

## 📁 Project Structure

```
BatteryGuardian/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/         # Custom hooks
│   │   └── assets/        # Static assets
│   └── package.json
├── server/                # Node.js backend
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── middleware/       # Express middleware
│   └── config/          # Configuration
├── ml/                   # Machine Learning
│   ├── train/           # Training scripts
│   ├── models/          # Trained models
│   ├── data/            # Training data
│   └── utils/           # ML utilities
├── docker/              # Docker configuration
├── scripts/             # Automation scripts
└── tests/               # Test files
```

## 🔍 API Endpoints

### Battery Endpoints
- `GET /api/battery/stats` - Get battery statistics
- `POST /api/battery/data` - Submit battery data
- `GET /api/battery/prediction` - Get health prediction

### User Endpoints
- `POST /api/user/register` - Register user
- `POST /api/user/login` - User login
- `GET /api/user/profile` - Get user profile

## 🛠️ Troubleshooting

### Common Issues

1. **Redis Connection Failed:**
```bash
# Start Redis in WSL
wsl sudo service redis-server start

# Or use Docker
docker run -d -p 6379:6379 redis:6.2-alpine
```

2. **Python Dependencies Error:**
```powershell
# Update pip and reinstall
cd ml
.\venv\Scripts\Activate.ps1
python.exe -m pip install --upgrade pip
pip install -r requirements.txt
```

3. **TensorFlow.js Converter Not Found:**
```powershell
# Install tensorflowjs
pip install tensorflowjs
```

4. **Node Module Issues:**
```powershell
# Clear and reinstall
Remove-Item node_modules -Recurse -Force
Remove-Item client/node_modules -Recurse -Force
Remove-Item server/node_modules -Recurse -Force
npm install
cd client && npm install
cd ..\server && npm install
```

### Environment Variables

Create a `.env` file in the root directory:
```env
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_change_in_production
REACT_APP_API_URL=http://localhost:5000
NODE_ENV=development
```

## 📈 Features

- 🔋 Real-time battery monitoring
- 🧠 ML-powered health predictions
- 📊 Interactive dashboards
- 🔔 Smart notifications
- 📱 Responsive design
- 🐳 Docker support
- 🧪 Comprehensive testing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

---

**Need help?** Check the troubleshooting section or create an issue on GitHub.
