#!/bin/bash

# BlockEngine SSL/TLS Setup Script
# Configures Let's Encrypt certificate and Nginx reverse proxy

set -e

DOMAIN=${1:-staging.yourdomain.com}
EMAIL=${2:-admin@yourdomain.com}

if [ "$DOMAIN" = "" ] || [ "$DOMAIN" = "staging.yourdomain.com" ]; then
    echo "Usage: ./scripts/setup-ssl.sh <domain> <email>"
    echo "Example: ./scripts/setup-ssl.sh staging.blockengine.com admin@blockengine.com"
    exit 1
fi

echo "🔒 Setting up SSL/TLS for $DOMAIN..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo "❌ This script must be run as root (use sudo)"
    exit 1
fi

# Install Nginx if not present
if ! command -v nginx &> /dev/null; then
    echo "📦 Installing Nginx..."
    apt update
    apt install -y nginx
fi

# Install Certbot
if ! command -v certbot &> /dev/null; then
    echo "📦 Installing Certbot..."
    apt install -y certbot python3-certbot-nginx
fi

# Create Nginx config
echo "⚙️  Creating Nginx configuration..."
cat > /etc/nginx/sites-available/blockengine << EOF
# HTTP redirect to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    return 301 https://\$server_name\$request_uri;
}

# HTTPS configuration
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $DOMAIN;

    # SSL certificates (will be populated by certbot)
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Performance
    client_max_body_size 50M;
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;

    # Logging
    access_log /var/log/nginx/blockengine-access.log;
    error_log /var/log/nginx/blockengine-error.log;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
    }
}
EOF

# Enable the site
ln -sf /etc/nginx/sites-available/blockengine /etc/nginx/sites-enabled/blockengine

# Disable default site
rm -f /etc/nginx/sites-enabled/default

# Test Nginx config
echo "🔍 Testing Nginx configuration..."
if ! nginx -t; then
    echo "❌ Nginx configuration error"
    exit 1
fi

# Restart Nginx to serve HTTP for certbot
echo "🔄 Restarting Nginx..."
systemctl restart nginx

# Obtain SSL certificate
echo "📜 Obtaining SSL certificate from Let's Encrypt..."
certbot certonly \
    --nginx \
    --non-interactive \
    --agree-tos \
    --email "$EMAIL" \
    -d "$DOMAIN"

if [ $? -ne 0 ]; then
    echo "❌ Failed to obtain SSL certificate"
    exit 1
fi

# Reload Nginx with SSL
echo "🔄 Reloading Nginx with SSL..."
systemctl reload nginx

# Enable Nginx auto-start
systemctl enable nginx

# Setup auto-renewal
echo "🔄 Setting up automatic certificate renewal..."
systemctl enable certbot.timer
systemctl start certbot.timer

echo ""
echo "================================"
echo "✅ SSL/TLS Setup Complete!"
echo "================================"
echo ""
echo "🔒 Certificate Details:"
certbot certificates -d $DOMAIN
echo ""
echo "🔗 Your site is now available at:"
echo "   https://$DOMAIN"
echo ""
echo "📋 Certificate will auto-renew 30 days before expiration"
echo ""
echo "🔍 Check Nginx status:"
echo "   sudo systemctl status nginx"
echo ""
echo "📊 View Nginx logs:"
echo "   sudo tail -f /var/log/nginx/blockengine-access.log"
echo "   sudo tail -f /var/log/nginx/blockengine-error.log"
echo ""
