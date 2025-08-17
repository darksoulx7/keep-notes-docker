#!/bin/bash

# Keep Notes Fly.io Deployment Script
# This script deploys the Keep Notes application to Fly.io

set -e  # Exit on any error

echo "🚁 Keep Notes Fly.io Deployment Script"
echo "======================================"

# Color codes for output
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

# Check if flyctl is installed
if ! command -v flyctl &> /dev/null; then
    print_error "Fly CLI is not installed!"
    echo "Install it with: curl -L https://fly.io/install.sh | sh"
    exit 1
fi

# Check if user is logged in
if ! flyctl auth whoami &> /dev/null; then
    print_error "You are not logged in to Fly.io!"
    echo "Login with: flyctl auth login"
    exit 1
fi

print_success "Fly CLI is installed and you are logged in!"

# Check if .env.fly file exists
if [ ! -f ".env.fly" ]; then
    print_error ".env.fly file not found!"
    print_warning "Please create .env.fly with your Fly.io settings"
    exit 1
fi

print_status "Loading Fly.io environment variables..."
export $(cat .env.fly | grep -v '#' | awk '/=/ {print $1}')

print_status "Starting deployment process..."

# Step 1: Deploy PostgreSQL Database
print_status "1. Deploying PostgreSQL database..."
if flyctl apps list | grep -q "keep-notes-postgres"; then
    print_warning "PostgreSQL app already exists, updating..."
    flyctl deploy -c fly-postgres.toml
else
    print_status "Creating new PostgreSQL app..."
    flyctl apps create keep-notes-postgres
    flyctl deploy -c fly-postgres.toml
fi

# Set PostgreSQL password
print_status "Setting PostgreSQL password..."
flyctl secrets set POSTGRES_PASSWORD="$POSTGRES_PASSWORD" -a keep-notes-postgres

print_success "PostgreSQL deployed!"

# Step 2: Deploy MongoDB Database
print_status "2. Deploying MongoDB database..."
if flyctl apps list | grep -q "keep-notes-mongodb"; then
    print_warning "MongoDB app already exists, updating..."
    flyctl deploy -c fly-mongodb.toml
else
    print_status "Creating new MongoDB app..."
    flyctl apps create keep-notes-mongodb
    flyctl deploy -c fly-mongodb.toml
fi

# Set MongoDB password
print_status "Setting MongoDB password..."
flyctl secrets set MONGO_INITDB_ROOT_PASSWORD="$MONGO_PASSWORD" -a keep-notes-mongodb

print_success "MongoDB deployed!"

# Wait for databases to be ready
print_status "Waiting for databases to be ready..."
sleep 60

# Step 3: Deploy Backend API
print_status "3. Deploying backend API..."
cd backend

if flyctl apps list | grep -q "keep-notes-backend"; then
    print_warning "Backend app already exists, updating..."
    flyctl deploy
else
    print_status "Creating new backend app..."
    flyctl apps create keep-notes-backend
    flyctl deploy
fi

# Set backend secrets
print_status "Setting backend secrets..."
flyctl secrets set \
    POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
    MONGODB_URI="$MONGODB_URI" \
    JWT_SECRET="$JWT_SECRET" \
    FRONTEND_URL="$FRONTEND_URL" \
    POSTGRES_HOST="keep-notes-postgres.internal" \
    -a keep-notes-backend

cd ..
print_success "Backend deployed!"

# Step 4: Deploy Frontend
print_status "4. Deploying frontend..."
cd frontend

if flyctl apps list | grep -q "keep-notes-frontend"; then
    print_warning "Frontend app already exists, updating..."
    flyctl deploy
else
    print_status "Creating new frontend app..."
    flyctl apps create keep-notes-frontend
    flyctl deploy
fi

# Set frontend environment variables
print_status "Setting frontend environment variables..."
flyctl secrets set REACT_APP_API_URL="$REACT_APP_API_URL" -a keep-notes-frontend

cd ..
print_success "Frontend deployed!"

# Step 5: Check deployment status
print_status "5. Checking deployment status..."
echo ""
echo "========================================"
echo "🎉 Deployment Complete!"
echo "========================================"
echo ""
echo "App Status:"
echo "• PostgreSQL: $(flyctl status -a keep-notes-postgres | grep -o 'started\|stopped' | head -1)"
echo "• MongoDB: $(flyctl status -a keep-notes-mongodb | grep -o 'started\|stopped' | head -1)"
echo "• Backend: $(flyctl status -a keep-notes-backend | grep -o 'started\|stopped' | head -1)"
echo "• Frontend: $(flyctl status -a keep-notes-frontend | grep -o 'started\|stopped' | head -1)"
echo ""
echo "Access your application:"
echo "• Frontend: $FRONTEND_URL"
echo "• Backend API: $REACT_APP_API_URL"
echo ""
echo "Useful commands:"
echo "• View logs: flyctl logs -a <app-name>"
echo "• SSH into app: flyctl ssh console -a <app-name>"
echo "• Scale app: flyctl scale memory 1gb -a <app-name>"
echo "• Monitor: flyctl dashboard"
echo ""
print_success "Happy note-taking on Fly.io! 🚁📝"