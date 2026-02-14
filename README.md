# VENDO - Tunisian FinTech Digital Asset Marketplace MVP

A production-ready MVP for a Tunisian digital asset marketplace with integrated payment gateways (Clictopay, Flouci, Manual USSD), comprehensive security, and compliance with INPDP regulations.

## 🎯 Key Features

### Phase 1: Social Account Marketplace
- **YouTube, TikTok, Instagram, Facebook, Twitch** account buying/selling
- **Bio-code verification** for account ownership proof
- **Secure account transfer** with escrow protection
- **Ratings and reviews** system

### Payment Processing
- **Clictopay Integration** (SMT) - Visa/MasterCard payments
- **Flouci Integration** - Mobile wallet-to-wallet transactions
- **Manual Payment** - USSD (*140#) and bank transfer with operator verification
- **Webhook handlers** with signature verification and idempotency
- **Automatic payment reconciliation**

### Back Office & Admin Panel
- **Role-Based Access Control (RBAC)** - Admin, Moderator, Support roles
- **Listing approval workflow** with rejection reasons
- **Payment verification** for manual methods
- **Dispute investigation and resolution**
- **User suspension and moderation**
- **Comprehensive audit logging**

### Security & Compliance
- **Dual-database architecture** - Marketplace DB + Encrypted Vault DB
- **AES-256-GCM encryption** for all PII data
- **INPDP compliance** - Tunisian data protection standards
- **PCI-DSS Level 3** - Payment card data security
- **GDPR compliance** - Data rights implementation
- **Webhook signature verification** - HMAC-SHA256
- **Timestamp validation** - Prevent replay attacks
- **Row-level security** - Database-level access control

---

## 📁 Project Structure

```
vendo/
├── backend/
│   ├── src/
│   │   ├── main.ts                          # Application entry point
│   │   ├── app.module.ts                    # Root module
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/                        # Authentication & JWT
│   │   │   ├── marketplace/                 # Core marketplace logic
│   │   │   ├── payment/
│   │   │   │   ├── controllers/
│   │   │   │   │   ├── webhook.controller.ts    # Webhook handlers
│   │   │   │   │   └── payment.controller.ts
│   │   │   │   ├── services/
│   │   │   │   │   ├── payment-factory.service.ts
│   │   │   │   │   └── payment-webhook.service.ts
│   │   │   │   ├── gateways/
│   │   │   │   │   ├── clictopay.gateway.ts     # Clictopay implementation
│   │   │   │   │   ├── flouci.gateway.ts        # Flouci implementation
│   │   │   │   │   └── manual.gateway.ts        # Manual/USSD implementation
│   │   │   │   ├── interfaces/
│   │   │   │   │   └── payment-gateway.interface.ts
│   │   │   │   └── payment.module.ts
│   │   │   │
│   │   │   ├── vault/                       # PII Encryption & Storage
│   │   │   │   ├── services/
│   │   │   │   │   └── encryption.service.ts
│   │   │   │   └── vault.module.ts
│   │   │   │
│   │   │   ├── admin/                       # Back Office & Moderation
│   │   │   │   ├── controllers/
│   │   │   │   │   └── admin-moderation.controller.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── admin-moderation.service.ts
│   │   │   │   ├── guards/
│   │   │   │   │   └── rbac.guard.ts
│   │   │   │   ├── decorators/
│   │   │   │   │   └── require-roles.decorator.ts
│   │   │   │   └── admin.module.ts
│   │   │   │
│   │   │   └── moderation/                  # Dispute & Report Management
│   │   │       └── moderation.module.ts
│   │   │
│   │   └── common/
│   │       ├── guards/
│   │       ├── strategies/
│   │       ├── pipes/
│   │       └── decorators/
│   │
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── (marketplace)/
│   │   │   ├── listings/
│   │   │   ├── account/
│   │   │   └── orders/
│   │   └── (admin)/
│   │       ├── dashboard/
│   │       ├── moderation/
│   │       └── payments/
│   │
│   └── package.json
│
├── prisma/
│   ├── schema.prisma                # Marketplace DB schema
│   ├── schema-vault.prisma          # Vault DB schema
│   ├── migrations/
│   └── generated/
│
├── ARCHITECTURE.md                  # System design and diagrams
├── DEPLOYMENT.md                    # OVHcloud deployment guide
└── README.md                        # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn
- Docker & Docker Compose (optional)

### Environment Setup

1. **Clone repository**
```bash
git clone https://github.com/vendo-tn/vendo-mvp.git
cd vendo-mvp
```

2. **Copy environment template**
```bash
cp .env.example .env
```

3. **Install dependencies**
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

4. **Configure environment variables** (see `/DEPLOYMENT.md`)

### Database Setup

```bash
# Navigate to project root
cd backend

# Install Prisma CLI
npm install -g prisma

# Create databases on PostgreSQL
psql -U postgres -c "CREATE DATABASE vendo_marketplace;"
psql -U postgres -c "CREATE DATABASE vendo_vault;"

# Apply migrations
prisma migrate deploy

# Seed initial data (optional)
prisma db seed
```

### Run Locally

```bash
# Terminal 1: Backend (NestJS)
cd backend
npm run start:dev
# Runs on http://localhost:3001

# Terminal 2: Frontend (Next.js)
cd frontend
npm run dev
# Runs on http://localhost:3000

# Terminal 3: Webhook Testing (ngrok for local webhooks)
ngrok http 3001
# Forward Clictopay/Flouci webhooks to your local instance
```

---

## 📋 API Documentation

### REST API
- **Swagger Docs**: http://localhost:3001/api/docs

### Payment Webhooks

#### Clictopay Webhook
```
POST /api/webhooks/payments/clictopay
Headers:
  X-Signature: HMAC-SHA256 signature
  X-Timestamp: timestamp
```

#### Flouci Webhook
```
POST /api/webhooks/payments/flouci
Headers:
  X-Signature: HMAC-SHA256 signature
  X-Timestamp: timestamp
```

#### Manual Payment Verification
```
POST /api/webhooks/payments/manual
Body:
  {
    "referenceCode": "D17XXXX",
    "amount": 250.00,
    "orderId": "order-123",
    "status": "completed",
    "verifiedBy": "admin-user-id"
  }
```

---

## 🔐 Security Features

### Encryption
- **AES-256-GCM** for data at rest
- **TLS 1.3** for data in transit
- **Asymmetric encryption** for API key exchange

### Authentication
- **JWT tokens** with refresh rotation
- **Bio-code handshake** for account verification
- **2FA ready** (Google Authenticator, TOTP)

### Payment Security
- **HMAC-SHA256** webhook signature verification
- **Timestamp validation** (prevent replay attacks)
- **Idempotency keys** for payment requests
- **PCI-DSS compliance** for card data

### Access Control
- **RBAC** with granular permissions
- **Audit logging** for all actions
- **IP whitelisting** for admin access
- **Rate limiting** per endpoint

---

## 📊 Database Schema

### Marketplace Database
- Users, Listings, Orders
- Payments, Transactions
- Ratings, Disputes, Reports
- Audit Logs

### Vault Database (Encrypted)
- Personal Information (Names, Emails, Phone)
- KYC Data (IDs, Passports, Verification)
- Bank Accounts & Card Details
- Biometric Data (Optional)
- Access & Deletion Logs

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage report
npm run test:cov
```

---

## 🔄 Webhook Testing

### Local Webhook Testing with ngrok

```bash
# 1. Start backend
npm run start:dev

# 2. In another terminal, expose local endpoint
ngrok http 3001

# 3. Update webhook URL in gateway dashboards
# https://xxxx.ngrok.io/api/webhooks/payments/clictopay

# 4. Test with sample payload
curl -X POST http://localhost:3001/api/webhooks/payments/clictopay \
  -H "Content-Type: application/json" \
  -H "X-Signature: your-signature" \
  -d '{
    "transactionId": "CLK-12345",
    "orderId": "order-123",
    "amount": 25000,
    "status": "COMPLETED",
    "timestamp": 1705000000
  }'
```

---

## 🌐 Deployment

### OVHcloud Kubernetes

```bash
# Build Docker images
docker build -t vendo-backend:latest -f backend/Dockerfile ./backend
docker build -t vendo-frontend:latest -f frontend/Dockerfile ./frontend

# Push to OVH Container Registry
docker push vendo-backend:latest
docker push vendo-frontend:latest

# Deploy to Kubernetes
kubectl apply -f k8s/

# Verify deployment
kubectl get pods -n vendo-prod
kubectl logs -f deployment/vendo-backend -n vendo-prod
```

For detailed deployment instructions, see `/DEPLOYMENT.md`

---

## 📱 Supported Payment Methods

### Clictopay (Visa/MasterCard)
- **Card tokenization** for recurring payments
- **3D Secure** for enhanced security
- **Instant payment confirmation**
- **Automatic reconciliation**

### Flouci (Mobile Money)
- **Orange Money** support
- **Tunisie Télécom** support
- **Wallet-to-wallet transfers**
- **Real-time notifications**

### Manual/USSD
- **USSD dial code** (*140*...) generation
- **Bank transfer** reference codes
- **Manual operator verification**
- **D17 confirmation codes**
- **24-48 hour settlement**

---

## 👥 Admin Roles & Permissions

### Admin
- Full platform access
- User suspension/deletion
- Dispute escalation
- System configuration
- Audit log access

### Moderator
- Listing approval/rejection
- Payment verification
- Dispute investigation
- User reports review
- Cannot delete users

### Support Agent
- Read-only access to orders
- User communication
- Dispute tracking
- Cannot approve/reject

---

## 📞 Support & Contributing

### Bug Reports
- Create issue on GitHub
- Include error logs and transaction ID
- Provide reproduction steps

### Feature Requests
- Discuss in GitHub Discussions
- Consider compliance impact
- Estimate development effort

### Security Issues
- **DO NOT** open public issues
- Email security@vendo.tn with details
- Allow 48 hours for response

---

## 📄 License

Proprietary - Vendo SARL

---

## 📋 Compliance

- ✅ **INPDP** - Tunisian Data Protection Authority
- ✅ **PCI-DSS Level 3** - Payment Card Industry
- ✅ **GDPR** - Data rights and retention
- ✅ **AML/KYC** - Anti-Money Laundering procedures

---

## 🗂️ Additional Documentation

- `/ARCHITECTURE.md` - Complete system design
- `/DEPLOYMENT.md` - OVHcloud deployment guide
- `backend/README.md` - Backend API documentation
- `frontend/README.md` - Frontend UI guide

---

**Status**: MVP Ready for Production Deployment
**Last Updated**: January 2025
**Maintainers**: Vendo Engineering Team
