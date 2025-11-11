# 🚀 SENTINEL-X Deployment Guide

Complete deployment guide for the Supreme Global Intelligence Platform.

## 📋 Prerequisites

- **Node.js** 20+ with pnpm 9+
- **Docker** & Docker Compose
- **PostgreSQL** 16+
- **Redis** 7+
- API Keys:
  - OpenAI API Key
  - Anthropic API Key
  - Google Gemini API Key
  - GitHub Token
  - HuggingFace Token

## 🎯 Quick Start (5 Minutes)

### One-Line Deployment

```bash
curl -sSL https://raw.githubusercontent.com/your-org/sentinel-x/main/infrastructure/scripts/deploy-local.sh | bash
```

### Manual Deployment

```bash
# 1. Clone repository
git clone <repository-url>
cd sentinel-x

# 2. Run setup wizard
node infrastructure/scripts/setup.js

# 3. Deploy with Docker
bash infrastructure/scripts/deploy-local.sh
```

## 🐳 Docker Deployment

### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale collector=3 --scale analyzer=2
```

## ☸️ Kubernetes Deployment

### Prerequisites
- Kubernetes cluster (1.25+)
- kubectl configured
- Helm 3+

### Deploy

```bash
# Apply configurations
kubectl apply -k infrastructure/kubernetes/overlays/production

# Check status
kubectl get pods -n sentinel-x

# View logs
kubectl logs -f -n sentinel-x deployment/sentinel-web
```

### Scale

```bash
# Scale web frontend
kubectl scale deployment sentinel-web --replicas=5 -n sentinel-x

# Auto-scaling (HPA already configured)
kubectl get hpa -n sentinel-x
```

## 🔧 Configuration

### Environment Variables

Create `.env` file with:

```bash
# Database
DATABASE_URL="postgresql://sentinel:password@localhost:5432/sentinelx"
REDIS_URL="redis://:password@localhost:6379"

# AI APIs
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."
GEMINI_API_KEY="..."

# Data Sources
GITHUB_TOKEN="ghp_..."
HUGGINGFACE_TOKEN="hf_..."

# Security
NEXTAUTH_SECRET="your-secret-key"
```

### Service Ports

- **Frontend**: 3000
- **Collector**: 8001
- **Analyzer**: 8002
- **Orchestrator**: 8003
- **Notification**: 8004
- **Grafana**: 3001
- **Prometheus**: 9090

## 📊 Monitoring

### Grafana Dashboards

Access: http://localhost:3001
Default: `admin / admin`

Available dashboards:
- Service Health
- API Performance
- AI Model Usage
- Cost Tracking
- Alert Analytics

### Prometheus Metrics

Access: http://localhost:9090

Key metrics:
- `sentinel_requests_total`
- `sentinel_ai_latency`
- `sentinel_articles_processed`
- `sentinel_api_cost`

## 🔒 Security

### Production Checklist

- [ ] Change default passwords
- [ ] Enable SSL/TLS
- [ ] Configure firewall rules
- [ ] Set up API rate limiting
- [ ] Enable authentication
- [ ] Configure backup strategy
- [ ] Set up monitoring alerts

### SSL/TLS Setup

```bash
# Generate certificates
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout infrastructure/nginx/ssl/sentinel.key \
  -out infrastructure/nginx/ssl/sentinel.crt

# Update nginx configuration
# Restart nginx
docker-compose restart nginx
```

## 🔄 Updates & Maintenance

### Update Services

```bash
# Pull latest images
docker-compose pull

# Rebuild and restart
docker-compose up -d --build

# Run migrations if needed
docker-compose exec web pnpm prisma migrate deploy
```

### Database Backup

```bash
# Backup
docker-compose exec postgres pg_dump -U sentinel sentinelx > backup.sql

# Restore
docker-compose exec -T postgres psql -U sentinel sentinelx < backup.sql
```

### Logs Management

```bash
# View logs
docker-compose logs -f [service-name]

# Clear logs
docker-compose down
docker system prune -a --volumes
```

## 📈 Performance Tuning

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_articles_published ON articles(published_at);
CREATE INDEX idx_articles_sentiment ON articles(sentiment);
CREATE INDEX idx_trends_topic ON trends(topic, created_at);
```

### Redis Configuration

```bash
# Increase max memory
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

### Service Scaling

```yaml
# docker-compose.override.yml
services:
  collector:
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '2'
          memory: 2G
```

## 🐛 Troubleshooting

### Common Issues

**Database connection failed**
```bash
# Check PostgreSQL is running
docker-compose ps postgres
# Check connection string
docker-compose logs postgres
```

**Redis connection error**
```bash
# Test Redis
docker-compose exec redis redis-cli ping
# Check password
docker-compose logs redis
```

**Service not starting**
```bash
# Check logs
docker-compose logs [service-name]
# Rebuild container
docker-compose up -d --build [service-name]
```

## 🎓 Advanced Topics

### Multi-Region Deployment

See: `docs/deployment/multi-region.md`

### High Availability Setup

See: `docs/deployment/ha-setup.md`

### Cost Optimization

See: `docs/deployment/cost-optimization.md`

## 📞 Support

- Documentation: `/docs`
- Issues: GitHub Issues
- Community: Discord Server

## 📄 License

MIT License - see LICENSE file

---

**SENTINEL-X** - Control the intelligence flow, control the future. 🚀🧠
