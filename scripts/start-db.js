#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');

console.log('🐘 Starting PostgreSQL with Docker Compose...\n');

try {
  // Try modern 'docker compose' first (v2+), fall back to 'docker-compose' if needed
  let composeCmd = 'docker compose';
  
  try {
    execSync(`${composeCmd} version`, { stdio: 'pipe' });
  } catch (e) {
    console.log('⚠️  "docker compose" not found, trying "docker-compose"...');
    composeCmd = 'docker-compose';
  }

  // ADD: Load DATA_STORAGE_MODE from .env
  require('dotenv').config();
  const storageMode = process.env.DATA_STORAGE_MODE || 'docker';
  
  console.log(`\n📁 Storage Mode: ${storageMode.toUpperCase()}`);
  
  // If using local storage, ensure directory exists
  if (storageMode === 'local') {
    const fs = require('fs');
    const path = require('path');
    const localDataDir = path.join(__dirname, '..', 'db', 'postgres_data');
    if (!fs.existsSync(localDataDir)) {
      fs.mkdirSync(localDataDir, { recursive: true });
      console.log(`✅ Created local data directory: ${localDataDir}`);
    }
  }

  // Start container
  execSync(`${composeCmd} up -d postgres`, { stdio: 'inherit' });
  
  console.log('\n⏳ Waiting for database to be ready...');
  
  // Wait for health check
  for (let i = 1; i <= 30; i++) {
    try {
      execSync(`${composeCmd} exec -T postgres pg_isready -U pawsco_user`, { 
        stdio: 'pipe' 
      });
      console.log('✅ Database is ready!\n');
      console.log('📊 Connection info:');
      console.log('  Host: localhost');
      console.log('  Port: 5432');
      console.log('  User: pawsco_user');
      console.log('  Database: pawsco_dev\n');
      process.exit(0);
    } catch (e) {
      console.log(`⏳ Attempt ${i}/30...`);
      execSync('sleep 1', { stdio: 'pipe' });
    }
  }
  
  console.log('❌ Database failed to start');
  process.exit(1);
} catch (err) {
  console.error('❌ Error:', err.message);
  console.error('\n📋 Troubleshooting:');
  console.error('   1. Is Docker installed? → docker --version');
  console.error('   2. Is Docker running? → sudo systemctl start docker');
  console.error('   3. Can you run docker? → docker ps');
  process.exit(1);
}