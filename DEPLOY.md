# BlockEngine Deployment Quick Reference

**Status:** Ready for staging deployment  
**Last Updated:** 2026-04-20

---

## 🚀 Quick Start (5 minutes)

### On Your Staging Server

```bash
# 1. SSH into server
ssh user@staging.server.com

# 2. Create app directory
mkdir -p /opt/blockengine && cd /opt/blockengine

# 3. Clone repository
git clone <your-repo-url> .
git checkout feature/user-registration-and-oauth

# 4. Configure environment
cp .env.staging.example .env
nano .env
# Update: DATABASE_URL, SESSION_SECRET, GOOGLE_*, S3_*, GEMINI_*, SMTP_*

# 5. Deploy with one command
chmod +x scripts/deploy.sh
./scripts/deploy.sh staging

# 6. Verify it's running
docker-compose ps
curl http://localhost:3000
```

---

## 📋 Files Overview

| File | Purpose |
|------|---------|
| `Dockerfile` | Docker image definition |
| `docker-compose.yml` | Multi-container orchestration |
| `scripts/deploy.sh` | One-command deployment |
| `scripts/migrate.sh` | Database migrations |
| `scripts/setup-ssl.sh` | SSL/TLS certificate setup |
| `DEPLOYMENT.md` | Full deployment guide |
| `DEPLOYMENT_CHECKLIST.md` | Pre-deployment checklist |
| `.env.staging.example` | Staging environment template |
| `db/migrations/` | SQL migration files |

---

## 🔑 Environment Setup

### Copy template
```bash
cp .env.staging.example .env
```

### Fill in critical variables
```env
SESSION_SECRET=<run: openssl rand -hex 32>
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
GOOGLE_REDIRECT_URI=https://staging.yourdomain.com/auth/google/callback
S3_ENDPOINT=<your S3 endpoint>
S3_BUCKET=blockengine-staging
S3_ACCESS_KEY=<your key>
S3_SECRET_KEY=<your secret>
GEMINI_API_KEY=<from Google Cloud>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<your email>
SMTP_PASS=<app password>
SMTP_FROM=staging@blockengine.com
```

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View status
docker-compose ps

# View logs
docker-compose logs -f web      # Application logs
docker-compose logs -f db       # Database logs

# Connect to database
docker-compose exec db psql -U blockengine -d blockengine

# Stop services
docker-compose down

# Rebuild images
docker-compose build --no-cache
```

---

## 🗄️ Database Migrations

```bash
# Check migration status
./scripts/migrate.sh status

# Run pending migrations
./scripts/migrate.sh up

# Reset database (WARNING: deletes all data)
./scripts/migrate.sh reset

# Run fresh (drops and recreates)
./scripts/migrate.sh fresh
```

---

## 🔒 SSL/TLS Setup

```bash
# Prerequisites: Nginx and Certbot
sudo apt install -y nginx certbot python3-certbot-nginx

# Run automated SSL setup
sudo ./scripts/setup-ssl.sh staging.yourdomain.com admin@yourdomain.com

# Verify certificate
sudo certbot certificates

# Manual renewal test
sudo certbot renew --dry-run
```

**After SSL setup:**
- ✅ HTTP → HTTPS redirect enabled
- ✅ Security headers configured
- ✅ Auto-renewal enabled
- ✅ Access at `https://staging.yourdomain.com`

---

## 🔍 Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs web

# Verify environment variables
docker-compose config | grep -A 20 "environment"

# Rebuild without cache
docker-compose build --no-cache
docker-compose up -d
```

### Database connection failed
```bash
# Check if DB is running
docker-compose ps db

# Test connection directly
docker-compose exec db pg_isready -U blockengine

# View database logs
docker-compose logs db
```

### Out of disk space
```bash
# Clean Docker
docker system prune -a --volumes

# Check disk usage
du -sh /var/lib/docker/*
```

### Application slow
```bash
# Check resource usage
docker stats

# Check database logs for slow queries
docker-compose logs db | grep "slow"

# Verify no network issues
docker-compose exec web curl -I http://db:5432
```

---

## 📊 Monitoring

### Health Checks
```bash
watch 'docker-compose ps | grep -E "health|Status"'
```

### Resource Usage
```bash
docker stats blockengine-web blockengine-db
```

### Database Backups
```bash
# Manual backup
docker-compose exec db pg_dump -U blockengine blockengine > backup_$(date +%Y%m%d).sql

# Automatic daily backup (add to crontab)
0 2 * * * cd /opt/blockengine && docker-compose exec -T db pg_dump -U blockengine blockengine > backups/backup_$(date +\%Y\%m\%d).sql
```

---

## ⚡ Performance Tuning

### Enable query logging
Edit `docker-compose.yml`:
```yaml
db:
  environment:
    - POSTGRES_INIT_ARGS=-c log_statement=all
```

### Increase connections (if needed)
```yaml
db:
  environment:
    - POSTGRES_INIT_ARGS=-c max_connections=200
```

### Monitor slow queries
```bash
docker-compose exec db psql -U blockengine -d blockengine -c \
  "SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"
```

---

## 🔐 Security Checklist

- [ ] SESSION_SECRET is 32+ characters
- [ ] Database password is NOT `blockengine_pass` in production
- [ ] SSL/TLS is enabled (HTTPS only)
- [ ] Firewall rules restrict SSH to your IP
- [ ] API keys are rotated regularly
- [ ] Backups are tested and restorable
- [ ] Logs are monitored for suspicious activity
- [ ] No sensitive data in git history

---

## 📝 Logs & Debugging

```bash
# Follow application logs in real-time
docker-compose logs -f web

# View last 100 lines
docker-compose logs --tail 100 web

# Search logs
docker-compose logs web | grep ERROR

# Nginx access logs
sudo tail -f /var/log/nginx/blockengine-access.log

# Nginx error logs
sudo tail -f /var/log/nginx/blockengine-error.log
```

---

## 🔄 Updates & Maintenance

### Pull latest code
```bash
git pull origin feature/user-registration-and-oauth

# Rebuild and restart
docker-compose up -d --build

# Verify
docker-compose logs -f web
```

### Database migrations for updates
```bash
./scripts/migrate.sh status
./scripts/migrate.sh up
```

### Clean up old images
```bash
docker image prune -a
```

---

## 📞 Support

For issues:
1. Check logs: `docker-compose logs`
2. Review DEPLOYMENT.md for detailed guide
3. Check DEPLOYMENT_CHECKLIST.md
4. Review CLAUDE.md for architecture

---

## Useful Links

- **Full Guide:** See `DEPLOYMENT.md`
- **Pre-Deployment:** See `DEPLOYMENT_CHECKLIST.md`
- **Architecture:** See `CLAUDE.md`
- **Database Schema:** See `db/migrations/001_initial_schema.sql`

---

## Next Steps

1. ✅ Configure `.env` file
2. ✅ Run `./scripts/deploy.sh staging`
3. ✅ Run `./scripts/setup-ssl.sh <domain> <email>`
4. ✅ Complete `DEPLOYMENT_CHECKLIST.md`
5. ✅ Test with staging users
6. ✅ Monitor logs and metrics
