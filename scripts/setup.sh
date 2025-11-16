#!/bin/bash
# filepath: /home/user/code/group-project-ApolloTheG0d-huy/scripts/setup.sh

set -e

echo "🚀 Setting up Paws & Company project..."

# 1. Install Node dependencies
echo "📦 Installing npm packages..."
npm install

# 2. Check if Docker is installed
if ! command -v docker &> /dev/null; then
  echo "❌ Docker not found. Installing..."
  curl -fsSL https://get.docker.com -o get-docker.sh
  sh get-docker.sh
  rm get-docker.sh
  echo "✅ Docker installed"
fi

# 3. Add user to docker group (Linux only)
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
  if ! groups $USER | grep -q docker; then
    echo "👤 Adding user to docker group..."
    sudo usermod -aG docker $USER
    echo "ℹ️  Please log out and log back in for group changes to take effect"
  fi
fi

# 4. Start database
echo "🐘 Starting PostgreSQL..."
npm run db:start

echo "✅ Setup complete! Run 'npm start' to launch the app"