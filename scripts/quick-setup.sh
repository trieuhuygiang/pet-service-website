#!/bin/bash

echo "🐾 Paws & Company - Quick Setup"
echo "================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << 'ENVFILE'
DB_USER=addiction_user
DB_PASS=password_123
DB_NAME=pawsco_dev
DB_HOST=127.0.0.1
DB_PORT=5432
NODE_ENV=development
PORT=3001
SESSION_SECRET=your_secret_key_here_change_in_production
ENVFILE
    echo "✅ .env file created"
else
    echo "⚠️  .env file already exists, skipping..."
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🗄️  Setting up database..."
bash scripts/setup-db.sh

echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║                                                        ║"
echo "║            🎉 Setup Complete! 🎉                       ║"
echo "║                                                        ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""
echo "🚀 To start the server, run:"
echo "   npm start"
echo ""
echo "📱 Then visit:"
echo "   http://localhost:3001"
echo ""
echo "🔑 Admin login:"
echo "   Email: admin@pawsco.com"
echo "   Password: password123"
echo ""
