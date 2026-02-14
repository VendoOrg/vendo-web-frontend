# VENDO MVP - Deployment & Configuration Guide

## 1. ENVIRONMENT VARIABLES SETUP

### Backend (.env file)

```bash
# ==========================================
# Application Environment
# ==========================================
NODE_ENV=production
BACKEND_PORT=3001
FRONTEND_URL=https://vendo.tn

# ==========================================
# JWT & Authentication
# ==========================================
JWT_SECRET=your-secret-key-min-32-chars
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# ==========================================
# Database - Marketplace (Primary)
# ==========================================
DATABASE_MARKETPLACE_URL=postgresql://user:password@marketplace-db.ovh.net:5432/vendo_marketplace
DATABASE_MARKETPLACE_POOL_SIZE=10
DATABASE_MARKETPLACE_STATEMENT_CACHE_SIZE=25

# ==========================================
# Database - Vault (Encrypted PII)
# ==========================================
DATABASE_VAULT_URL=postgresql://user:password@vault-db.ovh.net:5432/vendo_vault
DATABASE_VAULT_POOL_SIZE=5
DATABASE_VAULT_STATEMENT_CACHE_SIZE=25

# ==========================================
# Encryption
# ==========================================
ENCRYPTION_MASTER_KEY=base64-encoded-256-bit-key
ENCRYPTION_ALGORITHM=aes-256-gcm

# ==========================================
# Clictopay Payment Gateway (SMT)
# ==========================================
CLICTOPAY_ENABLED=true
CLICTOPAY_MERCHANT_ID=your-merchant-id
CLICTOPAY_MERCHANT_KEY=your-merchant-key
CLICTOPAY_API_KEY=your-api-key
CLICTOPAY_API_URL=https://api.clictopay.com/v1
CLICTOPAY_WEBHOOK_SECRET=your-webhook-secret

# ==========================================
# Flouci Payment Gateway (Mobile Money)
# ==========================================
FLOUCI_ENABLED=true
FLOUCI_API_KEY=your-api-key
FLOUCI_API_SECRET=your-api-secret
FLOUCI_APP_ID=your-app-id
FLOUCI_API_URL=https://api.flouci.tn/v1
FLOUCI_WEBHOOK_SECRET=your-webhook-secret

# ==========================================
# Manual Payment (USSD/Bank Transfer)
# ==========================================
MANUAL_PAYMENT_ENABLED=true
MANUAL_BANK_ACCOUNT=12345678901234567890
MANUAL_BANK_IBAN=TN5910006009999999999999999
MANUAL_USSD_DIAL_STRING=*140*

# ==========================================
# OVHcloud Configuration
# ==========================================
OVH_TENANT_NAME=vendo-project
OVH_USERNAME=vendo-user
OVH_PASSWORD=your-ovh-password
OVH_AUTH_URL=https://auth.cloud.ovh.net/v3
OVH_REGION=GRA11

# OVH Object Storage
OVH_STORAGE_URL=https://storage.gra.cloud.ovh.net
OVH_STORAGE_CONTAINER=vendo-files
OVH_STORAGE_REGION=GRA

# OVH KMS (Key Management)
OVH_KMS_URL=https://kms.gra.cloud.ovh.net
OVH_KMS_KEY_ID=your-kms-key-id

# ==========================================
# Email Service
# ==========================================
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@vendo.tn

# ==========================================
# Logging & Monitoring
# ==========================================
LOG_LEVEL=info
SENTRY_DSN=your-sentry-dsn
DATADOG_API_KEY=your-datadog-key

# ==========================================
# Security
# ==========================================
CORS_ORIGINS=https://vendo.tn,https://www.vendo.tn,https://admin.vendo.tn
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
API_KEY_HEADER=X-API-Key

# ==========================================
# Compliance & Security
# ==========================================
INPDP_DATA_LOCALIZATION=TN
DATA_RETENTION_DAYS=2555
ENCRYPTION_KEY_ROTATION_DAYS=90
```

---

## 2. DOCKER DEPLOYMENT

### Backend Dockerfile

```dockerfile
# Builder stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

# Build NestJS application
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

### Frontend Dockerfile

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

EXPOSE 3000

CMD ["npm", "start"]
```

---

## 3. KUBERNETES DEPLOYMENT

### Namespace & Secrets

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: vendo-prod

---
apiVersion: v1
kind: Secret
metadata:
  name: vendo-backend-secrets
  namespace: vendo-prod
type: Opaque
stringData:
  DATABASE_MARKETPLACE_URL: postgresql://...
  DATABASE_VAULT_URL: postgresql://...
  JWT_SECRET: your-jwt-secret
  ENCRYPTION_MASTER_KEY: base64-encoded-key
  CLICTOPAY_API_KEY: your-key
  FLOUCI_API_SECRET: your-secret
```

### Backend Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vendo-backend
  namespace: vendo-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: vendo-backend
  template:
    metadata:
      labels:
        app: vendo-backend
    spec:
      containers:
      - name: backend
        image: vendo-backend:latest
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: "production"
        - name: BACKEND_PORT
          value: "3001"
        envFrom:
        - secretRef:
            name: vendo-backend-secrets
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 3001
          initialDelaySeconds: 10
          periodSeconds: 5
        securityContext:
          runAsNonRoot: true
          runAsUser: 1001

---
apiVersion: v1
kind: Service
metadata:
  name: vendo-backend-service
  namespace: vendo-prod
spec:
  type: ClusterIP
  ports:
  - port: 3001
    targetPort: 3001
  selector:
    app: vendo-backend

---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: vendo-backend-hpa
  namespace: vendo-prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: vendo-backend
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

---

## 4. DATABASE SETUP (PostgreSQL)

### Marketplace DB Initialization

```sql
-- Create marketplace database
CREATE DATABASE vendo_marketplace;

-- Connect to database
\c vendo_marketplace

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Create schemas
CREATE SCHEMA IF NOT EXISTS public;
CREATE SCHEMA IF NOT EXISTS audit;
CREATE SCHEMA IF NOT EXISTS payments;

-- Create audit log table (for all modifications)
CREATE TABLE audit.audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  action VARCHAR(255),
  resource_type VARCHAR(255),
  resource_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit.audit_logs(created_at DESC);

-- Apply Prisma migrations
-- prisma migrate deploy --skip-generate
```

### Vault DB Initialization (Encryption-focused)

```sql
-- Create vault database
CREATE DATABASE vendo_vault;

\c vendo_vault

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create schemas
CREATE SCHEMA IF NOT EXISTS vault;
CREATE SCHEMA IF NOT EXISTS access_logs;

-- Create access log table
CREATE TABLE access_logs.access_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  accessed_by UUID,
  access_type VARCHAR(50), -- VIEW, EXPORT, DECRYPT
  resource_id UUID,
  ip_address INET,
  access_granted BOOLEAN,
  access_denied_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_access_logs_user_id ON access_logs.access_logs(user_id);
CREATE INDEX idx_access_logs_accessed_by ON access_logs.access_logs(accessed_by);
CREATE INDEX idx_access_logs_created_at ON access_logs.access_logs(created_at DESC);

-- Apply Prisma migrations
-- prisma migrate deploy --skip-generate
```

---

## 5. SECURITY HARDENING

### Network Security

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: vendo-backend-network-policy
  namespace: vendo-prod
spec:
  podSelector:
    matchLabels:
      app: vendo-backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: vendo-frontend
    ports:
    - protocol: TCP
      port: 3001
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: vendo-prod
    ports:
    - protocol: TCP
      port: 5432  # PostgreSQL
  - to:
    - podSelector: {}
    ports:
    - protocol: TCP
      port: 53    # DNS
    - protocol: UDP
      port: 53
```

### SSL/TLS Termination

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: vendo-tls
  namespace: vendo-prod
spec:
  secretName: vendo-tls
  issuerRef:
    name: letsencrypt-prod
    kind: ClusterIssuer
  dnsNames:
  - vendo.tn
  - api.vendo.tn
  - admin.vendo.tn
```

---

## 6. MONITORING & LOGGING

### Prometheus Metrics

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: vendo-prod
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'vendo-backend'
      static_configs:
      - targets: ['vendo-backend-service:3001']
      metrics_path: '/metrics'
```

### ELK Stack Integration

```bash
# Filebeat config for logs
filebeat.inputs:
- type: container
  paths:
    - '/var/lib/docker/containers/*/*.log'

output.elasticsearch:
  hosts: ["elasticsearch:9200"]
  username: "${ELASTIC_USER}"
  password: "${ELASTIC_PASSWORD}"
```

---

## 7. BACKUP & DISASTER RECOVERY

### Database Backups

```bash
#!/bin/bash
# Daily backup script for OVHcloud PostgreSQL

BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup Marketplace DB
pg_dump postgresql://user:pass@marketplace-db.ovh.net:5432/vendo_marketplace | \
  gzip > "$BACKUP_DIR/marketplace_$DATE.sql.gz"

# Backup Vault DB
pg_dump postgresql://user:pass@vault-db.ovh.net:5432/vendo_vault | \
  gzip > "$BACKUP_DIR/vault_$DATE.sql.gz"

# Upload to OVH Object Storage
swift upload vendo-backups "$BACKUP_DIR/marketplace_$DATE.sql.gz"
swift upload vendo-backups "$BACKUP_DIR/vault_$DATE.sql.gz"

# Delete old backups (keep 30 days)
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete
```

---

## 8. COMPLIANCE CHECKLIST

- [ ] INPDP Data Protection registation
- [ ] PCI-DSS Level 3 compliance verification
- [ ] All PII encrypted with AES-256-GCM
- [ ] HTTPS/TLS 1.3+ enabled
- [ ] Audit logging operational
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Secrets management via OVH KMS
- [ ] Regular security audits scheduled
- [ ] Incident response plan documented
- [ ] Data retention policies implemented
- [ ] User consent mechanisms in place

---

## 9. DEPLOYMENT CHECKLIST

- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] Docker images built and tested
- [ ] Kubernetes manifests validated
- [ ] SSL certificates installed
- [ ] Monitoring and logging configured
- [ ] Backup systems tested
- [ ] Load balancer configured
- [ ] WAF rules deployed
- [ ] DNS records updated
- [ ] Team training completed
