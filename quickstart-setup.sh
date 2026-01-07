#!/bin/bash

# Cyrenza Platform - Quick Start Setup Script
# This script sets up the development environment for Cyrenza Platform

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MARKETING_APP="$SCRIPT_DIR/apps/marketing"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}   Cyrenza Platform - Quick Start Setup${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

# Check Node.js
echo ""
echo -e "${YELLOW}Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js is not installed${NC}"
  echo "Please install Node.js from https://nodejs.org"
  exit 1
fi
NODE_VERSION=$(node --version)
echo -e "${GREEN}✓ Node.js ${NODE_VERSION}${NC}"

# Check pnpm
echo ""
echo -e "${YELLOW}Checking pnpm installation...${NC}"
if ! command -v pnpm &> /dev/null; then
  echo -e "${YELLOW}⚠ pnpm is not installed. Installing...${NC}"
  npm install -g pnpm
fi
PNPM_VERSION=$(pnpm --version)
echo -e "${GREEN}✓ pnpm ${PNPM_VERSION}${NC}"

# Install dependencies
echo ""
echo -e "${YELLOW}Installing dependencies...${NC}"
cd "$SCRIPT_DIR"
pnpm install
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Run verification
echo ""
echo -e "${YELLOW}Running routing verification...${NC}"
bash verify-routing.sh 2>&1 | tail -20

# Build marketing app
echo ""
echo -e "${YELLOW}Building marketing app...${NC}"
pnpm run build:marketing
echo -e "${GREEN}✓ Build completed${NC}"

# Display next steps
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

echo ""
echo -e "${BLUE}Next Steps:${NC}"
echo ""
echo "1. Start development server:"
echo -e "   ${YELLOW}npm run dev --workspace=@cyrenza/marketing${NC}"
echo ""
echo "2. Build for production:"
echo -e "   ${YELLOW}pnpm run build:marketing${NC}"
echo ""
echo "3. Preview production build:"
echo -e "   ${YELLOW}cd apps/marketing && npm run preview${NC}"
echo ""
echo "4. Deploy to Vercel:"
echo -e "   ${YELLOW}vercel deploy --prod${NC}"
echo ""
echo "5. View routing documentation:"
echo -e "   ${YELLOW}cat ROUTING_DEPLOYMENT_GUIDE.md${NC}"
echo ""
echo "6. Run diagnostics:"
echo -e "   ${YELLOW}bash verify-routing.sh${NC}"
echo ""
echo -e "${BLUE}Important Directories:${NC}"
echo -e "  Marketing App: ${YELLOW}apps/marketing/${NC}"
echo -e "  Router Config: ${YELLOW}apps/marketing/src/router/${NC}"
echo -e "  Pages: ${YELLOW}apps/marketing/src/pages/${NC}"
echo -e "  Deployment Config: ${YELLOW}apps/marketing/vercel.json${NC}"
echo ""
echo -e "${BLUE}Resources:${NC}"
echo -e "  Routing Guide: ${YELLOW}ROUTING_DEPLOYMENT_GUIDE.md${NC}"
echo -e "  Diagnostics: ${YELLOW}ROUTING_DIAGNOSTICS.md${NC}"
echo -e "  Verification: ${YELLOW}verify-routing.sh${NC}"
echo ""
