# BlockEngine Deployment Checklist

Complete this checklist before deploying to staging or production.

---

## Pre-Deployment (Local Development)

- [ ] Code is committed and pushed
- [ ] All tests pass locally
  ```bash
  npm run typecheck
  npm run lint
  npm run test  # if tests exist
  ```
- [ ] `.env.example` is up-to-date with all required variables
- [ ] No secrets are committed in code
- [ ] Database migrations are created for schema changes
- [ ] Code follows CLAUDE.md conventions

---

## Server Preparation

### Infrastructure

- [ ] Server is provisioned (Ubuntu 20.04+ or similar)
- [ ] Domain name is registered and DNS configured
- [ ] Server has at least 2GB RAM, 10GB disk space
- [ ] Server has public IP and security group configured
- [ ] SSH key pair is set up for authentication

### Software Installation

- [ ] Docker 20.10+ is installed
  ```bash
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  ```

- [ ] Docker Compose 2.0+ is installed
  ```bash
  sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  ```

- [ ] Git is installed
  ```bash
  sudo apt install -y git
  ```

- [ ] Application directory is created
  ```bash
  sudo mkdir -p /opt/blockengine
  sudo chown $USER:$USER /opt/blockengine
  ```

---

## Application Setup

### Clone and Configure

- [ ] Repository is cloned
  ```bash
  cd /opt/blockengine
  git clone <repo-url> .
  git checkout feature/user-registration-and-oauth
  ```

- [ ] `.env` file is created from `.env.example`
  ```bash
  cp .env.example .env
  ```

### Environment Variables Configuration

**Critical Variables** — Must be configured for staging:

- [ ] **DATABASE_URL**
  - [ ] Host is set to `db` (Docker service name)
  - [ ] Port is `5432`
  - [ ] Database name is `blockengine`
  - [ ] User is `blockengine`
  - [ ] Password is changed from default

- [ ] **SESSION_SECRET** (minimum 32 characters)
  ```bash
  openssl rand -hex 32
  ```

- [ ] **GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET**
  - [ ] From Google Cloud Console
  - [ ] OAuth callback URI updated: `https://<domain>/auth/google/callback`

- [ ] **GOOGLE_REDIRECT_URI**
  - [ ] Set to `https://<staging-domain>/auth/google/callback`
  - [ ] Must match Google OAuth configuration

- [ ] **S3 Configuration**
  - [ ] S3_ENDPOINT: Your S3-compatible endpoint
  - [ ] S3_BUCKET: Staging bucket name
  - [ ] S3_ACCESS_KEY: Valid credentials
  - [ ] S3_SECRET_KEY: Valid credentials
  - [ ] S3_REGION: Correct AWS region

- [ ] **GEMINI_API_KEY**
  - [ ] Valid API key obtained from Google Cloud
  - [ ] API is enabled in project

- [ ] **SMTP Configuration**
  - [ ] SMTP_HOST: Valid SMTP server (e.g., smtp.gmail.com)
  - [ ] SMTP_PORT: Correct port (usually 587 for TLS)
  - [ ] SMTP_USER: Valid email account
  - [ ] SMTP_PASS: App-specific password (not account password)
  - [ ] SMTP_FROM: Valid sender email

**Optional Variables:**
- [ ] Set `NODE_ENV=production` in docker-compose.yml

---

## Database Setup

- [ ] Build Docker image
  ```bash
  docker-compose build
  ```

- [ ] Start database service
  ```bash
  docker-compose up -d db
  ```

- [ ] Wait for database to be healthy
  ```bash
  docker-compose exec db pg_isready -U blockengine
  ```

- [ ] Run migrations
  ```bash
  chmod +x scripts/migrate.sh
  ./scripts/migrate.sh up
  ```

- [ ] Verify migrations applied
  ```bash
  ./scripts/migrate.sh status
  ```

- [ ] Test database connection
  ```bash
  docker-compose exec db psql -U blockengine -d blockengine -c "SELECT COUNT(*) FROM schema_migrations;"
  ```

---

## Application Deployment

- [ ] Start all services
  ```bash
  docker-compose up -d
  ```

- [ ] Verify services are running
  ```bash
  docker-compose ps
  ```

- [ ] Check application logs (should see no errors)
  ```bash
  docker-compose logs -f web
  ```

- [ ] Test application health
  ```bash
  curl http://localhost:3000
  ```

- [ ] Verify database connectivity in logs
  - [ ] No "connection refused" errors
  - [ ] No "ENOTFOUND" errors

---

## SSL/TLS Setup

- [ ] Run SSL setup script (requires sudo)
  ```bash
  chmod +x scripts/setup-ssl.sh
  sudo ./scripts/setup-ssl.sh staging.yourdomain.com admin@yourdomain.com
  ```

- [ ] Verify SSL certificate
  ```bash
  sudo certbot certificates
  ```

- [ ] Test HTTPS connection
  ```bash
  curl -I https://staging.yourdomain.com
  ```

- [ ] Verify SSL certificate validity
  - [ ] No browser warnings
  - [ ] Certificate chain is complete
  - [ ] Valid for the correct domain

- [ ] Check Nginx is running
  ```bash
  sudo systemctl status nginx
  ```

- [ ] Enable Nginx auto-start
  ```bash
  sudo systemctl enable nginx
  ```

- [ ] Set up certificate auto-renewal
  ```bash
  sudo systemctl enable certbot.timer
  ```

---

## Functional Testing

### User Registration & Login

- [ ] Can create new user account with email
- [ ] Can log in with credentials
- [ ] Session persists across page reloads
- [ ] Can log out successfully
- [ ] Forgot password flow works

### OAuth (Google)

- [ ] Can log in with Google OAuth
- [ ] User account is created automatically
- [ ] Can link Google account to existing email account
- [ ] Session is created after OAuth login

### Blog Posts

- [ ] Can create new blog post (if authenticated)
- [ ] Post is published in English
- [ ] Translation to Vietnamese works
- [ ] Can view posts in both languages
- [ ] SEO meta tags are present

### Comments

- [ ] Can post comments on blog posts
- [ ] Comments are displayed in correct order
- [ ] Can view comments on different URIs

### Forums

- [ ] Can view forum channels
- [ ] Can create forum threads
- [ ] Can post replies in threads
- [ ] Can edit own posts
- [ ] Deleted posts show placeholder

### Storage (S3)

- [ ] Can upload images/avatars
- [ ] Images are accessible via URL
- [ ] No CORS issues

### Email

- [ ] Verification emails are sent
- [ ] Password reset emails work
- [ ] Email formatting is correct

---

## Performance & Monitoring

- [ ] Application response time is acceptable (<500ms)
- [ ] Database queries are optimized (no N+1 queries)
- [ ] No memory leaks evident in logs
- [ ] Disk usage is stable
- [ ] CPU usage during normal operations is <50%

---

## Security

- [ ] HTTPS is enabled and enforced (HTTP → HTTPS redirect)
- [ ] Security headers are set
  ```bash
  curl -I https://staging.yourdomain.com | grep -i "strict-transport"
  ```
- [ ] No sensitive data in logs
- [ ] Passwords are hashed
- [ ] Sessions have secure flags
- [ ] CORS is configured correctly
- [ ] Rate limiting is in place (if implemented)
- [ ] SQL injection is not possible (parameterized queries)
- [ ] XSS is mitigated (React escaping + CSP)
- [ ] CSRF tokens are used (Remix handles this)

---

## Backup & Disaster Recovery

- [ ] Database backup script is tested
  ```bash
  docker-compose exec db pg_dump -U blockengine blockengine > test_backup.sql
  ```

- [ ] Backup location is configured
  ```bash
  mkdir -p /opt/blockengine/backups
  ```

- [ ] Backup retention policy is set
  - [ ] Keep 30 days of daily backups
  - [ ] Keep 12 months of monthly backups

- [ ] Restore procedure is documented and tested
- [ ] Secrets backup location is secure

---

## Monitoring & Alerting

- [ ] Error logs are monitored
  ```bash
  tail -f /var/log/docker/blockengine-web.log
  ```

- [ ] Disk space monitoring is set up
  ```bash
  df -h / | alert if < 20% free
  ```

- [ ] Application restart on crash is configured
  - [ ] `restart: unless-stopped` in docker-compose.yml

- [ ] Health checks are functional
  ```bash
  docker-compose ps | grep healthy
  ```

---

## Documentation

- [ ] DEPLOYMENT.md is up-to-date
- [ ] Database schema documentation is current
- [ ] Environment variables are documented
- [ ] Troubleshooting guide is complete
- [ ] Team has access to deployment docs
- [ ] Runbook for common issues is created

---

## Post-Deployment

- [ ] Team can access the staging environment
- [ ] Analytics/monitoring is configured
- [ ] Error tracking is enabled (Sentry, etc. if used)
- [ ] Performance monitoring is in place
- [ ] Logs are accessible for debugging
- [ ] Database backups are running on schedule

---

## Handoff to QA

- [ ] QA team has staging access
- [ ] QA team has database with seed data
- [ ] QA team has test accounts
- [ ] QA team has test credentials for third-party services
- [ ] Known issues are documented
- [ ] Testing plan is provided

---

## Sign-Off

- [ ] Project lead approval
- [ ] DevOps/SRE approval
- [ ] Security review complete (if required)

**Deployed by:** ________________  
**Date:** ________________  
**Version:** ________________  

---

## Quick Rollback Procedure

If issues arise post-deployment:

```bash
# Stop current deployment
docker-compose down

# Restore database backup
docker-compose up -d db
docker-compose exec -T db psql -U blockengine blockengine < backups/latest_backup.sql

# Checkout previous version
git checkout <previous-tag>

# Rebuild and restart
docker-compose build
docker-compose up -d

# Verify
docker-compose logs -f web
```

---

## Useful Commands

```bash
# View all containers
docker-compose ps

# View logs for web app
docker-compose logs -f web

# Connect to database
docker-compose exec db psql -U blockengine -d blockengine

# Execute command in container
docker-compose exec web npm run typecheck

# Stop services
docker-compose down

# Restart services
docker-compose restart

# View resource usage
docker stats

# Clean up unused resources
docker system prune -a
```
