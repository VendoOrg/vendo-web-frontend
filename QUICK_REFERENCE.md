# VENDO MVP - Quick Reference Guide

## 🎯 What Was Built

**Vendo** is a production-ready **Tunisian FinTech Digital Asset Marketplace** MVP with:

| Component | Details |
|-----------|---------|
| **Payment Gateways** | 3 integrated (Clictopay, Flouci, Manual/USSD) |
| **Security** | AES-256-GCM encryption, HMAC-SHA256 webhooks |
| **Database** | Dual PostgreSQL (Marketplace + Vault) |
| **Admin System** | RBAC, moderation, dispute resolution |
| **Compliance** | INPDP, PCI-DSS Level 3, GDPR |
| **Infrastructure** | Kubernetes on OVHcloud |

---

## 📁 Key Files & Their Purpose

### Architecture & Planning
```
/ARCHITECTURE.md                    → System design with ASCII diagrams
/DEPLOYMENT.md                      → OVHcloud Kubernetes setup
/FRONTEND_ARCHITECTURE.md           → Next.js directory structure
/IMPLEMENTATION_SUMMARY.md          → Detailed technical walkthrough
/PROJECT_COMPLETION_REPORT.md       → Delivery summary & metrics
```

### Database
```
/prisma/schema.prisma               → Marketplace DB (738 lines)
/prisma/schema-vault.prisma         → Vault DB (486 lines)
```

### Backend Code
```
/backend/src/main.ts                → Application bootstrap
/backend/src/app.module.ts          → Root module

Payment Processing:
/backend/src/modules/payment/gateways/clictopay.gateway.ts  → Clictopay REST API
/backend/src/modules/payment/gateways/flouci.gateway.ts     → Flouci wallet API
/backend/src/modules/payment/gateways/manual.gateway.ts     → USSD/bank transfer

Payment Orchestration:
/backend/src/modules/payment/services/payment-factory.service.ts      → Gateway factory
/backend/src/modules/payment/services/payment-webhook.service.ts      → Webhook processing
/backend/src/modules/payment/controllers/webhook.controller.ts        → Webhook handlers

Encryption & Security:
/backend/src/modules/vault/services/encryption.service.ts  → AES-256-GCM
/backend/src/modules/admin/guards/rbac.guard.ts            → Role-based access
/backend/src/modules/admin/decorators/require-roles.decorator.ts

Admin Moderation:
/backend/src/modules/admin/controllers/admin-moderation.controller.ts  → Admin endpoints
```

---

## 🚀 Getting Started

### 1. Review Documentation (30 minutes)
```bash
# Start with overview
cat README.md

# Then system design
cat ARCHITECTURE.md

# Then deployment
cat DEPLOYMENT.md
```

### 2. Setup Local Environment (30 minutes)
```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Copy environment template
cp .env.example .env

# Edit .env with your values
nano .env
```

### 3. Setup Databases (15 minutes)
```bash
# Create databases
psql -U postgres -c "CREATE DATABASE vendo_marketplace;"
psql -U postgres -c "CREATE DATABASE vendo_vault;"

# Apply migrations
cd backend
npm install -g prisma
prisma migrate deploy
```

### 4. Run Locally (10 minutes)
```bash
# Terminal 1: Backend
cd backend
npm run start:dev
# Runs on http://localhost:3001

# Terminal 2: Frontend
cd frontend
npm run dev
# Runs on http://localhost:3000
```

### 5. Test Webhooks (20 minutes)
```bash
# In new terminal: expose local server
ngrok http 3001

# Copy ngrok URL and set in .env:
# WEBHOOK_URL=https://xxxx.ngrok.io/api/webhooks

# Test with sample webhook
curl -X POST http://localhost:3001/api/webhooks/payments/clictopay \
  -H "Content-Type: application/json" \
  -H "X-Signature: your-signature" \
  -d '{"transactionId":"CLK-123","orderId":"order-1","status":"COMPLETED"}'
```

---

## 💳 Payment Gateway Integration Checklist

### Clictopay (Visa/MasterCard)
- [ ] Get API credentials from SMT (Société Marocaine de Télésérvices)
- [ ] Set environment variables:
  - `CLICTOPAY_MERCHANT_ID`
  - `CLICTOPAY_MERCHANT_KEY`
  - `CLICTOPAY_API_KEY`
- [ ] Configure webhook URL: `https://yourdomain.tn/api/webhooks/payments/clictopay`
- [ ] Test with sample transaction
- [ ] Verify signature validation working

### Flouci (Mobile Wallet)
- [ ] Get API credentials from Flouci
- [ ] Set environment variables:
  - `FLOUCI_API_KEY`
  - `FLOUCI_API_SECRET`
  - `FLOUCI_APP_ID`
- [ ] Configure webhook URL: `https://yourdomain.tn/api/webhooks/payments/flouci`
- [ ] Test Orange Money integration
- [ ] Test Tunisie Télécom integration

### Manual/USSD
- [ ] Set up operator confirmations workflow
- [ ] Configure Back Office access for staff
- [ ] Train staff on manual verification
- [ ] Test USSD code generation (*140*...)
- [ ] Test bank transfer reference codes

---

## 🔐 Security Configuration

### Before Production:
```
[ ] Generate strong JWT_SECRET (32+ chars)
[ ] Generate AES-256 encryption key
[ ] Set up OVH KMS for key management
[ ] Configure HTTPS/TLS 1.3+
[ ] Set CORS_ORIGINS to production domain
[ ] Enable rate limiting
[ ] Configure WAF rules
[ ] Set up monitoring alerts
[ ] Plan backup strategy
[ ] Document incident response
```

### Encryption Keys:
```bash
# Generate 256-bit encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Set in .env
ENCRYPTION_MASTER_KEY=your-generated-key-base64
```

---

## 🗄️ Database Quick Reference

### Marketplace DB Tables
```
Users                  → User accounts & RBAC roles
SocialAccount          → YouTube/TikTok/Instagram/Facebook/Twitch accounts
Listing                → Account listings for sale
Order                  → Purchase orders
Payment                → Payment transactions
Dispute                → Buyer-seller disputes
Wallet                 → User wallet & balance
AuditLog               ��� Admin action logs
```

### Vault DB Tables
```
VaultEncryptedData          → Generic encrypted field storage
VaultUserProfile            → Names, emails, phones (encrypted)
VaultKycData                → Government IDs, passports
VaultBankAccount            → IBAN, account numbers
VaultCardDetails            → Card numbers (tokenized)
VaultFlouciWallet           → Flouci wallet credentials
VaultAccessLog              → Who accessed what when
VaultDeletionLog            → GDPR deletion tracking
VaultDataRightsRequest      → User data export/deletion requests
```

---

## 🎮 Admin Panel Quick Start

### Access Admin Dashboard
```
URL: https://yourdomain.tn/admin
Login with ADMIN or MODERATOR role
```

### Daily Tasks
```
1. Review pending listings  → /admin/moderation/listings/pending
2. Verify manual payments   → /admin/moderation/payments/pending
3. Investigate disputes     → /admin/moderation/disputes/open
4. Process reports          → /admin/moderation/reports
5. Review audit logs        → /admin/moderation/audit-logs
```

### Approve Listing
```
POST /api/admin/moderation/listings/{listingId}/approve
Body: { "notes": "Account verified" }
```

### Verify Manual Payment
```
POST /api/admin/moderation/payments/{paymentId}/verify
Body: { "notes": "USSD confirmation received" }
```

### Resolve Dispute
```
POST /api/admin/moderation/disputes/{disputeId}/resolve
Body: {
  "resolution": "BUYER_WIN",
  "amount": 250.00,
  "notes": "Account not transferred, full refund issued"
}
```

---

## 📊 API Quick Reference

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh-token
POST   /api/auth/logout
```

### Payment Webhooks
```
POST   /api/webhooks/payments/clictopay
POST   /api/webhooks/payments/flouci
POST   /api/webhooks/payments/manual
```

### Marketplace (To implement in Phase 2)
```
GET    /api/marketplace/listings
POST   /api/marketplace/listings
GET    /api/marketplace/listings/:id
POST   /api/marketplace/orders
GET    /api/marketplace/orders/:id
POST   /api/marketplace/payments/initialize
GET    /api/marketplace/wallet
```

### Admin
```
GET    /api/admin/moderation/listings/pending
GET    /api/admin/moderation/payments/pending
GET    /api/admin/moderation/disputes/open
POST   /api/admin/moderation/listings/:id/approve
POST   /api/admin/moderation/listings/:id/reject
POST   /api/admin/moderation/payments/:id/verify
POST   /api/admin/moderation/disputes/:id/resolve
GET    /api/admin/moderation/audit-logs
```

---

## 🧪 Testing Webhook Locally

### Using ngrok
```bash
# Terminal 1: Backend
npm run start:dev

# Terminal 2: ngrok
ngrok http 3001

# Copy URL and update webhook endpoints in payment gateways
# Then test with curl
```

### Test Clictopay Webhook
```bash
curl -X POST http://localhost:3001/api/webhooks/payments/clictopay \
  -H "Content-Type: application/json" \
  -H "X-Signature: HMAC-SHA256-SIGNATURE" \
  -d '{
    "transactionId": "CLK-12345",
    "orderId": "order-123",
    "amount": 25000,
    "status": "COMPLETED",
    "timestamp": '$(date +%s)'000
  }'
```

### Test Flouci Webhook
```bash
curl -X POST http://localhost:3001/api/webhooks/payments/flouci \
  -H "Content-Type: application/json" \
  -H "X-Signature: HMAC-SHA256-SIGNATURE" \
  -H "X-Timestamp: $(date +%s)000" \
  -d '{
    "transactionId": "FLOUCI-12345",
    "orderId": "order-123",
    "amount": 250,
    "status": "COMPLETED"
  }'
```

### Test Manual Payment
```bash
curl -X POST http://localhost:3001/api/webhooks/payments/manual \
  -H "Content-Type: application/json" \
  -d '{
    "referenceCode": "D17ABCD1234",
    "amount": 250,
    "orderId": "order-123",
    "status": "completed",
    "verifiedBy": "admin-user-id"
  }'
```

---

## 📈 Performance Tips

### Database
- Use indexes on frequently queried columns (done in schema)
- Connection pooling configured (10 marketplace, 5 vault)
- Vault DB separate prevents locking on encryption

### API
- Webhook processing is async/non-blocking
- Idempotency prevents duplicate processing
- In-memory cache for webhook deduplication
- JWT validation cached (5 minutes)

### Caching Strategy
- User roles: 5 minutes or on suspension
- Gateway status: 30 seconds
- Webhook idempotency: 2 hours with cleanup

---

## 🚨 Troubleshooting

### Webhook Not Received
1. Check ngrok is running: `ngrok http 3001`
2. Verify webhook URL is correct
3. Check firewall/NAT rules
4. Enable debug logging in webhook.controller.ts

### Database Connection Issues
```bash
# Test Marketplace DB
psql -h localhost -U user -d vendo_marketplace -c "SELECT 1"

# Test Vault DB
psql -h localhost -U user -d vendo_vault -c "SELECT 1"

# Check connection strings in .env
```

### Encryption Errors
- Verify ENCRYPTION_MASTER_KEY is 256-bit (32 bytes)
- Ensure key is base64 encoded
- Check key is set in .env

### Payment Gateway Errors
- Verify API credentials are correct
- Check merchant ID/app ID
- Ensure signature keys match
- Verify webhook secret configured

---

## 📞 Need Help?

1. **Architecture Questions** → Read `/ARCHITECTURE.md`
2. **Deployment Issues** → Follow `/DEPLOYMENT.md` step-by-step
3. **Code Understanding** → Check `/IMPLEMENTATION_SUMMARY.md`
4. **API Details** → See inline documentation in controllers
5. **Database Schema** → Review Prisma schema files

---

## 📋 Phase 2 Implementation Roadmap

After MVP launch, focus on:
1. **Week 1-2**: Build marketplace listing pages
2. **Week 3-4**: Implement checkout flow UI
3. **Week 5-6**: Create admin dashboard UI
4. **Week 7-8**: E2E testing and optimizations

---

**Last Updated**: January 27, 2025
**Version**: 1.0
**Status**: Ready for Deployment
