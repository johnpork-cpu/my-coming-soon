#!/bin/bash

###############################################################################
# quantGPT - Build and Deploy Script
# This script builds the frontend and prepares it for IONOS deployment
###############################################################################

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║          quantGPT - Build & Deploy Script                 ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Check if we're in the right directory
if [ ! -d "quantgpt-frontend" ]; then
    echo -e "${RED}Error: quantgpt-frontend directory not found!${NC}"
    echo "Please run this script from the project root directory."
    exit 1
fi

echo -e "${YELLOW}Step 1: Checking prerequisites...${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed!${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}Error: Node.js version must be 18 or higher!${NC}"
    echo "Current version: $(node -v)"
    exit 1
fi

echo -e "${GREEN}✓ Node.js version: $(node -v)${NC}"

# Step 2: Install frontend dependencies
echo ""
echo -e "${YELLOW}Step 2: Installing frontend dependencies...${NC}"
cd quantgpt-frontend

if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found!${NC}"
    exit 1
fi

npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}Error: Failed to install dependencies!${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Step 3: Check for .env.local file
echo ""
echo -e "${YELLOW}Step 3: Checking environment configuration...${NC}"

if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}Warning: .env.local file not found!${NC}"
    echo "Creating from .env.example..."
    
    if [ -f ".env.example" ]; then
        cp .env.example .env.local
        echo -e "${YELLOW}Please edit .env.local and add your backend API URL!${NC}"
        echo "Press Enter to continue after editing, or Ctrl+C to cancel..."
        read
    else
        echo -e "${RED}Error: .env.example not found!${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}✓ Environment file exists${NC}"

# Step 4: Build the frontend
echo ""
echo -e "${YELLOW}Step 4: Building frontend (this may take a minute)...${NC}"

npm run export
if [ $? -ne 0 ]; then
    echo -e "${RED}Error: Build failed!${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build completed successfully${NC}"

# Step 5: Prepare deployment directory
echo ""
echo -e "${YELLOW}Step 5: Preparing deployment files...${NC}"

cd ..

# Remove old deployment directory if exists
if [ -d "quantgpt-deploy" ]; then
    echo "Removing old deployment directory..."
    rm -rf quantgpt-deploy
fi

# Create new deployment directory
mkdir -p quantgpt-deploy

# Copy built files
echo "Copying files to quantgpt-deploy/..."
cp -r quantgpt-frontend/out/* quantgpt-deploy/

# Create .htaccess file for IONOS
echo "Creating .htaccess file..."
cat > quantgpt-deploy/.htaccess << 'HTACCESS_END'
# quantGPT - IONOS Configuration

# Enable rewrite engine
RewriteEngine On

# Set base directory
RewriteBase /quantgpt/

# Force HTTPS (recommended for production)
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Handle Next.js static export routing
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ /quantgpt/index.html [L]

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/webp "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType text/javascript "access plus 1 month"
</IfModule>

# Gzip compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript text/javascript application/json
</IfModule>
HTACCESS_END

echo -e "${GREEN}✓ Deployment files ready${NC}"

# Step 6: Show summary and next steps
echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║               BUILD COMPLETED SUCCESSFULLY                ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}Your static files are ready in: quantgpt-deploy/${NC}"
echo ""
echo "Next steps:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. Upload to IONOS via FTP/SFTP:"
echo "   - Connect to your IONOS server"
echo "   - Navigate to your web root"
echo "   - Upload the contents of 'quantgpt-deploy/' to '/quantgpt/'"
echo ""
echo "2. Verify deployment:"
echo "   - Visit: https://ai.malatom.com/quantgpt/"
echo "   - Test chat functionality"
echo "   - Test file uploads"
echo ""
echo "3. Make sure your backend is deployed:"
echo "   - Backend should be running at the URL in .env.local"
echo "   - Test: https://your-backend-url/api/health"
echo ""
echo "For detailed deployment instructions, see:"
echo "   QUANTGPT_DEPLOYMENT_GUIDE.md"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}Good luck! 🚀${NC}"

