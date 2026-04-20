#!/bin/bash

# BlockEngine Deployment Script
# Usage: ./scripts/deploy.sh [staging|production]

set -e

ENVIRONMENT=${1:-staging}

if [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    echo "Usage: ./scripts/deploy.sh [staging|production]"
    exit 1
fi

echo "🚀 Deploying BlockEngine to $ENVIRONMENT..."

# Check Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    exit 1
fi

# Check .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Copy from .env.example and configure."
    exit 1
fi

# Build and start
echo "📦 Building Docker image..."
docker-compose build

echo "🗄️  Starting database..."
docker-compose up -d db

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

for i in {1..30}; do
    if docker-compose exec -T db pg_isready -U blockengine > /dev/null 2>&1; then
        echo "✅ Database is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Database failed to start"
        docker-compose logs db
        exit 1
    fi
    echo "  Attempt $i/30..."
    sleep 2
done

# Run migrations if migration scripts exist
if [ -d "db/migrations" ] && [ "$(ls -A db/migrations)" ]; then
    echo "🔄 Running database migrations..."
    for migration in db/migrations/*.sql; do
        if [ -f "$migration" ]; then
            echo "  Running $(basename $migration)..."
            docker-compose exec -T db psql -U blockengine -d blockengine -f "/docker-entrypoint-initdb.d/$(basename $migration)" || echo "  ⚠️  Migration may have already been applied"
        fi
    done
fi

echo "🌐 Starting web application..."
docker-compose up -d web

# Wait for web app to be ready
echo "⏳ Waiting for web app to be ready..."
for i in {1..30}; do
    if docker-compose exec -T web wget --quiet --tries=1 --spider http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ Web app is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "⚠️  Web app startup taking longer than expected"
        echo "Check logs with: docker-compose logs web"
        break
    fi
    echo "  Attempt $i/30..."
    sleep 2
done

echo ""
echo "================================"
echo "✅ Deployment Complete!"
echo "================================"
echo ""
echo "📊 Service Status:"
docker-compose ps
echo ""
echo "🔗 Access Application:"
echo "   http://localhost:3000"
echo ""
echo "📋 View Logs:"
echo "   docker-compose logs -f web"
echo "   docker-compose logs -f db"
echo ""
echo "📖 For more information, see DEPLOYMENT.md"
