#!/usr/bin/env bash
# =============================================================================
#  VTC Portal — Production Deployment Script
#  Taita Taveta County Government
#
#  Usage:
#    chmod +x deploy.sh
#    sudo ./deploy.sh              # Full deploy (builds + services + saves Apache vhost config)
#    sudo ./deploy.sh --update     # Rebuild & restart only (skip service setup)
#    sudo ./deploy.sh --help
# =============================================================================

set -euo pipefail

# ── Colour helpers ────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

info()    { echo -e "${CYAN}  [INFO]${NC}  $*"; }
success() { echo -e "${GREEN}  [OK]  ${NC}  $*"; }
warn()    { echo -e "${YELLOW}  [WARN]${NC}  $*"; }
error()   { echo -e "${RED}  [ERR] ${NC}  $*"; }
step()    { echo -e "\n${BOLD}${GREEN}──── $* ${NC}"; }
die()     { error "$*"; exit 1; }

# ── Script directory (resolve symlinks) ───────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
NEST_DIR="$SCRIPT_DIR/vtc-nest"
REACT_DIR="$SCRIPT_DIR"  # React app lives in the root directory
DATA_DIR="$NEST_DIR/data"
UPLOADS_DIR="$NEST_DIR/public/uploads"

# ── Configuration — edit these or override via environment ────────────────────
APP_USER="${APP_USER:-$(logname 2>/dev/null || echo "$SUDO_USER")}"
APP_PORT="${APP_PORT:-3000}"   # NestJS production listening port
SERVICE_NAME="vtc-api"

# Apache settings for AlmaLinux VPS
SERVER_IP="${SERVER_IP:-203.161.56.134}"
APACHE_SERVER_NAME="${APACHE_SERVER_NAME:-vtc.taitataveta.go.ke}"
APACHE_CONF_LOCAL="${SCRIPT_DIR}/vtc-portal-apache.conf"

UPDATE_ONLY=false

# ── Argument parsing ──────────────────────────────────────────────────────────
for arg in "$@"; do
  case "$arg" in
    --update) UPDATE_ONLY=true ;;
    --help|-h)
      echo ""
      echo "  Usage: sudo ./deploy.sh [--update]"
      echo ""
      echo "  --update   Rebuild apps and restart services (skip system setup)"
      echo "  --help     Show this message"
      echo ""
      exit 0
      ;;
  esac
done

# ── Banner ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}${BOLD}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║   Taita Taveta County Government — VTC Portal        ║${NC}"
echo -e "${GREEN}${BOLD}║   Production Deployment Script (AlmaLinux/cPanel)    ║${NC}"
echo -e "${GREEN}${BOLD}╚══════════════════════════════════════════════════════╝${NC}"
echo ""

# ── Privilege check ───────────────────────────────────────────────────────────
if [[ $EUID -ne 0 ]]; then
  die "This script must be run with sudo or as root.\n  Run: sudo ./deploy.sh"
fi

if [[ -z "$APP_USER" || "$APP_USER" == "root" ]]; then
  warn "APP_USER is not set or is 'root'. Services will run as root (not recommended)."
  warn "Set APP_USER before running:  APP_USER=youruser sudo ./deploy.sh"
fi

# ── Directory check ───────────────────────────────────────────────────────────
[[ -d "$NEST_DIR" ]] || die "vtc-nest directory not found at $NEST_DIR"
[[ -f "$REACT_DIR/package.json" ]] || die "package.json not found in root at $REACT_DIR"

# =============================================================================
# STEP 1 — OS & System dependencies detection (Debian/Ubuntu vs. AlmaLinux/RHEL)
# =============================================================================
step "Step 1 — System dependencies"

detect_os() {
  if [ -f /etc/redhat-release ]; then
    echo "rhel"
  elif [ -f /etc/debian_version ]; then
    echo "debian"
  else
    echo "unknown"
  fi
}

OS_TYPE=$(detect_os)
info "Detected OS classification: $OS_TYPE"

install_pkg() {
  local pkg=$1
  if [ "$OS_TYPE" = "rhel" ]; then
    if ! rpm -q "$pkg" &>/dev/null; then
      info "Installing $pkg via dnf..."
      dnf install -y "$pkg"
      success "Installed $pkg"
    else
      success "$pkg already installed"
    fi
  else
    if ! dpkg -s "$pkg" &>/dev/null 2>&1; then
      info "Installing $pkg via apt..."
      apt-get install -y "$pkg" -q
      success "Installed $pkg"
    else
      success "$pkg already installed"
    fi
  fi
}

# Ensure Node.js >= 18 is installed
if ! command -v node &>/dev/null || [[ "$(node -e 'process.exit(parseInt(process.version.slice(1)) < 18 ? 1 : 0)' 2>&1; echo $?)" == "1" ]]; then
  if [ "$OS_TYPE" = "rhel" ]; then
    info "Installing Node.js 20 LTS on RHEL/AlmaLinux..."
    dnf module enable -y nodejs:20 || true
    dnf install -y nodejs
  else
    info "Installing Node.js 20 LTS on Debian/Ubuntu..."
    apt-get update -qq
    install_pkg curl
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - -q
    install_pkg nodejs
  fi
fi
success "Node $(node -v) / npm $(npm -v)"

# Detect httpd vs apache2
if systemctl list-units --type=service 2>/dev/null | grep -q 'httpd\.service'; then
  APACHE_SVC="httpd"
elif systemctl list-units --type=service 2>/dev/null | grep -q 'apache2\.service'; then
  APACHE_SVC="apache2"
else
  APACHE_SVC="httpd" # fallback
fi
success "Web server system service identified: $APACHE_SVC"

# =============================================================================
# STEP 2 — Production .env
# =============================================================================
step "Step 2 — Production environment file"

ENV_FILE="$NEST_DIR/.env"
ENV_EXAMPLE="$NEST_DIR/.env.production.example"

# Write production config example
cat > "$ENV_EXAMPLE" << 'ENVEOF'
# ── Server ────────────────────────────────────────────────────────────────────
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://vtc.taitataveta.go.ke

# ── JWT (CHANGE THIS — use: openssl rand -base64 48) ─────────────────────────
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET

# ── Frappe ERP Backend ────────────────────────────────────────────────────────
FRAPPE_BASE_URL=http://45.90.123.75:8002
FRAPPE_API_KEY=your_frappe_api_key
FRAPPE_API_SECRET=your_frappe_api_secret

# ── SQLite database ───────────────────────────────────────────────────────────
DATABASE_URL="file:./data/vtc_local.db"

# ── Tilil SMS ─────────────────────────────────────────────────────────────────
TILILI_BASE_URL=https://api.tililtech.com/sms/v3/sendsms
TILILI_DLR_URL=https://api.tililtech.com/sms/v3/getdlr
TILILI_API_KEY=your_sms_api_key
TILILI_SENDER_ID=T-TAVETAGOV
ENVEOF
success "Wrote $ENV_EXAMPLE"

if [[ ! -f "$ENV_FILE" ]]; then
  warn ".env not found at $ENV_FILE"
  warn "Copy the example and fill in your production values, then re-run this script:"
  warn "  cp $ENV_EXAMPLE $ENV_FILE && nano $ENV_FILE"
  die "Deployment aborted — .env config is required."
fi

# =============================================================================
# STEP 3 — Directories & permissions
# =============================================================================
step "Step 3 — Directories & permissions"

mkdir -p "$DATA_DIR" "$UPLOADS_DIR"

if [[ -n "$APP_USER" && "$APP_USER" != "root" ]]; then
  chown -R "$APP_USER":"$APP_USER" "$SCRIPT_DIR"
fi
chmod 750 "$DATA_DIR"
success "Directories and ownership check completed"

# =============================================================================
# STEP 4 — Install dependencies (production)
# =============================================================================
step "Step 4 — Installing dependencies"

info "Installing root workspace dependencies (React frontend)..."
(cd "$REACT_DIR" && npm install --prefer-offline 2>&1 | tail -3)
success "Root React dependencies installed"

info "Installing vtc-nest dependencies..."
(cd "$NEST_DIR" && npm install --omit=dev --prefer-offline 2>&1 | tail -3)
success "vtc-nest NestJS dependencies installed"

# =============================================================================
# STEP 5 — Prisma: generate client & run migrations
# =============================================================================
step "Step 5 — Database migrations"

info "Generating Prisma client..."
(cd "$NEST_DIR" && npx prisma generate --schema=prisma/schema.prisma 2>&1 | tail -5)

info "Running Prisma migrations (deploy)..."
(cd "$NEST_DIR" && npx prisma migrate deploy 2>&1)
success "Database migrations applied"

# =============================================================================
# STEP 6 — Build React frontend
# =============================================================================
step "Step 6 — Building React frontend"

info "Running Vite production compilation..."
(cd "$REACT_DIR" && npx vite build 2>&1 | tail -10)

REACT_DIST="$REACT_DIR/dist"
[[ -d "$REACT_DIST" ]] || die "React build failed — dist/ directory not found"
success "React frontend built successfully → $REACT_DIST"

# =============================================================================
# STEP 7 — Build NestJS backend
# =============================================================================
step "Step 7 — Building NestJS backend"

info "Compiling NestJS TypeScript files..."
(cd "$NEST_DIR" && npx nest build 2>&1 | tail -10)

[[ -f "$NEST_DIR/dist/main.js" ]] || die "NestJS build failed — dist/main.js not found in vtc-nest"
success "NestJS backend compiled successfully → $NEST_DIR/dist/main.js"

# =============================================================================
# STEP 8 — systemd service (vtc-api)
# =============================================================================
step "Step 8 — systemd service ($SERVICE_NAME)"

NODE_BIN="$(command -v node)"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

cat > "$SERVICE_FILE" << SERVICEEOF
[Unit]
Description=Taita Taveta VTC Portal — NestJS API Gateways
After=network.target network-online.target
Wants=network-online.target

[Service]
Type=simple
User=${APP_USER:-root}
Group=${APP_USER:-root}
WorkingDirectory=${NEST_DIR}
ExecStart=${NODE_BIN} dist/main.js
EnvironmentFile=${ENV_FILE}
Restart=on-failure
RestartSec=5
StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

# Security hardening
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=full
ReadWritePaths=${DATA_DIR} ${UPLOADS_DIR}

[Install]
WantedBy=multi-user.target
SERVICEEOF

systemctl daemon-reload
systemctl enable "$SERVICE_NAME"

if systemctl is-active --quiet "$SERVICE_NAME"; then
  info "Restarting backend service ($SERVICE_NAME)..."
  systemctl restart "$SERVICE_NAME"
else
  info "Starting backend service ($SERVICE_NAME)..."
  systemctl start "$SERVICE_NAME"
fi

sleep 2
if systemctl is-active --quiet "$SERVICE_NAME"; then
  success "Service $SERVICE_NAME is running beautifully"
else
  error "Service $SERVICE_NAME failed to startup. Retrieve logs using command:"
  error "  journalctl -u $SERVICE_NAME -n 50 --no-pager"
  die "Service execution failed"
fi

# =============================================================================
# STEP 9 — Apache VirtualHost Config Generation (cPanel/AlmaLinux compliant)
# =============================================================================
if ! $UPDATE_ONLY; then
  step "Step 9 — Producing Apache VirtualHost Embed Config"

  SSL_CERT="/etc/letsencrypt/live/${APACHE_SERVER_NAME}/fullchain.pem"
  SSL_KEY="/etc/letsencrypt/live/${APACHE_SERVER_NAME}/privkey.pem"

  cat > "$APACHE_CONF_LOCAL" << APACHEEOF
# ─── VTC Portal — Taita Taveta County [Port ${APP_PORT}] ──────────────────────
# Created automatically for easy cPanel inclusion. Add this block to your Apache
# config file at: /etc/apache2/conf.d/includes/post_virtualhost_global.conf

# HTTP VirtualHost (Automatic Redirect to HTTPS)
<VirtualHost ${SERVER_IP}:80>
	ServerName ${APACHE_SERVER_NAME}
	Alias /.well-known/acme-challenge/ /var/www/letsencrypt/.well-known/acme-challenge/
	<Directory /var/www/letsencrypt/.well-known/acme-challenge/>
		Options None
		AllowOverride None
		Require all granted
	</Directory>
	RewriteEngine On
	RewriteCond %{REQUEST_URI} !^/.well-known/acme-challenge/
	RewriteRule ^ https://${APACHE_SERVER_NAME}%{REQUEST_URI} [R=301,L]
</VirtualHost>

# HTTPS VirtualHost (Proxy & Direct Static Asset Serving)
<VirtualHost ${SERVER_IP}:443>
	ServerName ${APACHE_SERVER_NAME}
	SSLEngine On
	SSLCertificateFile    ${SSL_CERT}
	SSLCertificateKeyFile ${SSL_KEY}

	# Serve Compiled React dist/ directly for extreme performance
	DocumentRoot ${REACT_DIST}
	<Directory ${REACT_DIST}>
		DirectoryIndex index.html
		Options -Indexes
		AllowOverride All
		Require all granted
	</Directory>

	# SPA Page Routing Fallback resource
	FallbackResource /index.html

	# Cache-control for static content-hashed production files
	<LocationMatch "\.(js|css|woff2?|ttf|otf|eot|ico|png|jpg|jpeg|gif|svg|webp)$">
		Header set Cache-Control "public, max-age=31536000, immutable"
	</LocationMatch>

	# Standard security response parameters
	Header always set X-Frame-Options        "SAMEORIGIN"
	Header always set X-Content-Type-Options "nosniff"
	Header always set Referrer-Policy        "strict-origin-when-cross-origin"

	# API Proxies directly to the high-speed NestJS backend server (Localhost Port ${APP_PORT})
	ProxyPreserveHost On
	ProxyRequests Off
	ProxyPass        /api    http://127.0.0.1:${APP_PORT}/api
	ProxyPassReverse /api    http://127.0.0.1:${APP_PORT}/api

	# Uploaded visual assets proxies handled by local Multer configurations
	ProxyPass        /uploads http://127.0.0.1:${APP_PORT}/uploads
	ProxyPassReverse /uploads http://127.0.0.1:${APP_PORT}/uploads

	ErrorLog  /var/log/httpd/vtc-portal-error.log
	CustomLog /var/log/httpd/vtc-portal-access.log combined
</VirtualHost>
APACHEEOF

  success "Local Apache VirtualHost config generated successfully → $APACHE_CONF_LOCAL"
fi

# =============================================================================
# Done
# =============================================================================
echo ""
echo -e "${GREEN}${BOLD}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║   Production Build & Daemon Deploy Complete!        ║${NC}"
echo -e "${GREEN}${BOLD}╚══════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${BOLD}API status check:${NC}     systemctl status $SERVICE_NAME"
echo -e "  ${BOLD}Live API logger:${NC}      journalctl -u $SERVICE_NAME -f"
echo ""

if ! $UPDATE_ONLY; then
  echo -e "  ${BOLD}Generated Apache Config:${NC} $APACHE_CONF_LOCAL"
  echo ""
  echo -e "  ${YELLOW}${BOLD}👉 ACTION REQUIRED — HOW TO EMBED IN CPANEL APACHE CONFIG:${NC}"
  echo -e "  Since you are using AlmaLinux with cPanel/httpd, follow these simple steps to integrate VTC Portal:"
  echo ""
  echo -e "  1. View the newly generated Apache configuration:"
  echo -e "     ${CYAN}cat ${APACHE_CONF_LOCAL}${NC}"
  echo ""
  echo -e "  2. Append/paste the content into your global includes file:"
  echo -e "     ${CYAN}sudo nano /etc/apache2/conf.d/includes/post_virtualhost_global.conf${NC}"
  echo ""
  echo -e "  3. Rebuild the master Apache configs and reload the web server service safely:"
  echo -e "     ${CYAN}sudo /usr/local/cpanel/scripts/rebuildhttpdconf${NC}"
  echo -e "     ${CYAN}sudo systemctl restart httpd${NC}"
  echo ""
fi
