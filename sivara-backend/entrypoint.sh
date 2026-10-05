#!/bin/sh
set -e

echo "=========================================="
echo "🚀 Sivara LMS Backend - Container Startup"
echo "=========================================="

# Step 1: Run Central DB Migrations
echo ""
echo "📦 Step 1: Running Central DB Migrations..."
node dist/scripts/run-central-migrations.js || {
  echo "❌ Central DB migration failed! Aborting startup."
  exit 1
}

# Step 2: Run Tenant Migrations
echo ""
echo "📦 Step 2: Running Tenant Migrations..."
node dist/scripts/run-tenant-migrations.js || {
  echo "❌ Tenant migration failed! Aborting startup."
  exit 1
}

# Step 3: Start NestJS Application
echo ""
echo "🚀 Step 3: Starting NestJS Application..."
exec node dist/main.js
