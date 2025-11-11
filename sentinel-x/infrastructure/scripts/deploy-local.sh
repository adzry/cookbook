#!/bin/bash
set -e

echo "🚀 SENTINEL-X Supreme Deployment - Local Environment"
echo "=================================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "\n${YELLOW}Checking prerequisites...${NC}"
command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ Docker required but not installed${NC}"; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo -e "${RED}❌ Docker Compose required${NC}"; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo -e "${YELLOW}Installing pnpm...${NC}"; npm i -g pnpm; }

echo -e "${GREEN}✅ Prerequisites check passed${NC}"

# Setup environment
if [ ! -f .env ]; then
    echo -e "\n${YELLOW}Creating .env file from template...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  IMPORTANT: Edit .env file with your API keys before proceeding!${NC}"
    echo -e "${YELLOW}Press Enter when .env is configured...${NC}"
    read
fi

# Install dependencies
echo -e "\n${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

# Setup database
echo -e "\n${YELLOW}🗄️  Setting up databases...${NC}"
docker-compose up -d postgres redis qdrant

# Wait for databases
echo -e "${YELLOW}Waiting for databases to be ready...${NC}"
sleep 10

# Run migrations
echo -e "\n${YELLOW}🔄 Running database migrations...${NC}"
cd packages/database
pnpm prisma migrate deploy
pnpm prisma generate
cd ../..

# Build services
echo -e "\n${YELLOW}🏗️  Building services...${NC}"
pnpm build

# Start all services
echo -e "\n${YELLOW}🎯 Starting all services...${NC}"
docker-compose up -d

# Wait for services
echo -e "\n${YELLOW}Waiting for services to start...${NC}"
sleep 20

# Health checks
echo -e "\n${YELLOW}🏥 Running health checks...${NC}"
check_service() {
    SERVICE=$1
    URL=$2
    if curl -f -s "$URL" > /dev/null; then
        echo -e "${GREEN}✅ $SERVICE is operational${NC}"
    else
        echo -e "${RED}❌ $SERVICE failed health check${NC}"
    fi
}

check_service "Web Frontend" "http://localhost:3000"
check_service "Collector Service" "http://localhost:8001/health"
check_service "Analyzer Service" "http://localhost:8002/health"
check_service "Prometheus" "http://localhost:9090/-/healthy"
check_service "Grafana" "http://localhost:3001/api/health"

# Display status
echo -e "\n${GREEN}=================================================="
echo -e "✅ SENTINEL-X DEPLOYED SUCCESSFULLY!"
echo -e "==================================================${NC}"
echo -e "\n${GREEN}Access your services:${NC}"
echo -e "🌐 Frontend:     http://localhost:3000"
echo -e "📊 Grafana:      http://localhost:3001 (admin/${GRAFANA_PASSWORD:-admin})"
echo -e "📈 Prometheus:   http://localhost:9090"
echo -e "🔧 Collector:    http://localhost:8001"
echo -e "🧠 Analyzer:     http://localhost:8002"
echo -e "\n${YELLOW}Useful commands:${NC}"
echo -e "  docker-compose logs -f       # View all logs"
echo -e "  docker-compose ps            # Check service status"
echo -e "  docker-compose down          # Stop all services"
echo -e "  docker-compose restart       # Restart services"
echo -e "\n${GREEN}Happy intelligence gathering! 🚀🧠${NC}"
