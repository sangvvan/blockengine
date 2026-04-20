# BlockEngine Deployment Guide

## Overview

BlockEngine is deployed as a Docker containerized application with PostgreSQL database. This guide covers deployment to a staging environment on a manual server.

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Server with at least 2GB RAM, 10GB disk space
- Domain name (for GOOGLE_REDIRECT_URI)

## Pre-Deployment Checklist

- [ ] Staging server is prepared (Ubuntu 20.04+ or similar)
- [ ] Docker and Docker Compose are installed
- [ ] Environment variables are configured (see `.env.example`)
- [ ] Database backups are in place (if migrating from existing instance)
- [ ] SSL certificate obtained (Let's Encrypt recommended)
- [ ] All required API keys are available (Google OAuth, Gemini, S3, SMTP)

## Setup Steps

### 1. Prepare the Server

```bash
# SSH into your staging server
ssh user@staging.server.com

# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Create app directory
sudo mkdir -p /opt/blockengine
sudo chown $USER:$USER /opt/blockengine
```

### 2. Clone and Configure

```bash
# Clone repository
cd /opt/blockengine
git clone <your-repo-url> .
git checkout feature/user-registration-and-oauth  # or your desired branch

# Create .env file from example
cp .env.example .env
```

### 3. Configure Environment Variables

Edit `.env` with your staging values:

```bash
nano .env
```

**Critical variables to update:**

```env
# Database (docker-compose sets up DB, but you can override)
DATABASE_URL=postgresql://blockengine:blockengine_pass@db:5432/blockengine

# Session secret (generate: openssl rand -hex 32)
SESSION_SECRET=<generate-random-32-char-string>

# Google OAuth
GOOGLE_CLIENT_ID=<your-staging-client-id>
GOOGLE_CLIENT_SECRET=<your-staging-secret>
GOOGLE_REDIRECT_URI=https://staging.yourdomain.com/auth/google/callback

# S3 Storage
S3_ENDPOINT=<your-s3-endpoint>
S3_BUCKET=blockengine-staging
S3_ACCESS_KEY=<your-key>
S3_SECRET_KEY=<your-secret>
S3_REGION=us-east-1

# Gemini AI
GEMINI_API_KEY=<your-gemini-key>

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<your-email>
SMTP_PASS=<your-app-password>
SMTP_FROM=staging@blockengine.com
```

### 4. Run Database Migrations

```bash
# Start database container
docker-compose up -d db

# Wait for DB to be ready
sleep 5

# Run migrations (if migration scripts exist in db/migrations)
docker-compose exec db psql -U blockengine -d blockengine -f /docker-entrypoint-initdb.d/001_initial_schema.sql
```

### 5. Build and Start Services

```bash
# Build the web app image
docker-compose build

# Start all services
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 6. Check Logs

```bash
# View web app logs
docker-compose logs -f web

# View database logs
docker-compose logs -f db

# Exit logs with Ctrl+C
```

## SSL/TLS Setup (Nginx Reverse Proxy)

For production-grade SSL, use Nginx as a reverse proxy:

### Install Nginx

```bash
sudo apt install -y nginx
```

### Create Nginx Config

Create `/etc/nginx/sites-available/blockengine`:

```nginx
server {
    listen 80;
    server_name staging.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name staging.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/staging.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/staging.yourdomain.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Enable Site and Get SSL Certificate

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/blockengine /etc/nginx/sites-enabled/

# Remove default site if needed
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx config
sudo nginx -t

# Obtain SSL certificate (install certbot first)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certonly --standalone -d staging.yourdomain.com

# Enable Nginx
sudo systemctl enable nginx
sudo systemctl restart nginx
```

## Maintenance

### View Logs

```bash
# Real-time logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail 100
```

### Update Application

```bash
# Pull latest code
git pull origin feature/user-registration-and-oauth

# Rebuild and restart
docker-compose up -d --build

# Verify
docker-compose ps
```

### Database Backup

```bash
# Manual backup
docker-compose exec db pg_dump -U blockengine blockengine > backup_$(date +%Y%m%d_%H%M%S).sql

# Automated backup (add to crontab)
0 2 * * * cd /opt/blockengine && docker-compose exec -T db pg_dump -U blockengine blockengine > backups/backup_$(date +\%Y\%m\%d_\%H\%M\%S).sql
```

### Stop Services

```bash
# Stop all containers (data persists)
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

## Troubleshooting

### Web app won't start

```bash
# Check logs
docker-compose logs web

# Verify environment variables
docker-compose exec web env

# Rebuild without cache
docker-compose build --no-cache
```

### Database connection issues

```bash
# Check if DB is healthy
docker-compose ps

# Connect directly to DB
docker-compose exec db psql -U blockengine -d blockengine

# Check database logs
docker-compose logs db
```

### Out of disk space

```bash
# Clean up Docker resources
docker system prune -a --volumes

# Check disk usage
du -sh /var/lib/docker/*
```

## Performance Tuning

### Increase PostgreSQL connections (if needed)

Edit `docker-compose.yml` and add to `db` service:

```yaml
environment:
  - POSTGRES_INIT_ARGS=-c max_connections=200
```

### Enable database query logging

Add to `db` environment:

```yaml
- POSTGRES_INIT_ARGS=-c log_statement=all
```

## Monitoring

### Health Checks

Services include health checks. Monitor them:

```bash
# Monitor health status
watch -n 5 'docker-compose ps | grep -E "health|Status"'
```

### CPU/Memory Usage

```bash
# Real-time stats
docker stats blockengine-web blockengine-db
```

## Security Notes

- Change default database password (`blockengine_pass`) in `.env`
- Keep Docker and system packages updated
- Use strong SESSION_SECRET (minimum 32 characters)
- Rotate API keys regularly
- Enable firewall (ufw) and restrict port access
- Use Let's Encrypt for free SSL certificates
- Monitor logs for suspicious activity

## Support

For issues or questions:
1. Check application logs: `docker-compose logs`
2. Review this guide's troubleshooting section
3. Check CLAUDE.md for architecture details
