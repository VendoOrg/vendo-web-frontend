# VENDO MVP - System Architecture Documentation
## Tunisian FinTech Digital Asset Marketplace

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT TIER (Frontend)                       │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │  Marketplace UI  │  │   User Wallet    │  │  Back Office     │  │
│  │  (Next.js)       │  │   Dashboard      │  │  Admin Panel     │  │
│  │  - Social Accts  │  │   (Next.js)      │  │  (Next.js)       │  │
│  │  - Listings      │  │   - Payments     │  │  - Moderation    │  │
│  │  - Verification  │  │   - History      │  │  - RBAC Control  │  │
│  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘  │
└───────────┼──────────────────────┼──────────────────────┼────────────┘
            │                      │                      │
            └──────────────────────┼──────────────────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │   API Gateway (Next.js)      │
                    │   - Request Routing          │
                    │   - Auth Middleware          │
                    │   - Rate Limiting            │
                    └──────────────┬───────────────┘
                                   │
┌──────────────────────────────────▼──────────────────────────────────┐
│                    APPLICATION TIER (Backend)                       │
├──────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │              NestJS Microservices Architecture                 │ │
│  ├────────────────────────────────────────────────────────────────┤ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │ │
│  │  │  Auth Module │  │ Marketplace  │  │  Payments    │        │ │
│  │  │ - JWT Tokens │  │  Module      │  │  Module      │        │ │
│  │  │ - Bio-Code   │  │ - Listings   │  │ - Factory    │        │ │
│  │  │   Verify     │  │ - Favorites  │  │ - Webhooks   │        │ │
│  │  │ - Sessions   │  │ - Ratings    │  │ - Status     │        │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘        │ │
│  │                                                                │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │ │
│  │  │  Vault       │  │  Moderation  │  │  Admin       │        │ │
│  │  │  Module      │  │  Module      │  │  Module      │        │ │
│  │  │ - Encryption │  │ - Disputes   │  │ - Users      │        │ │
│  │  │ - PII Mgmt   │  │ - Reports    │  │ - Roles      │        │ │
│  │  │ - KYC Data   │  │ - Review     │  │ - Permissions│        │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘        │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                │                                     │
└────────────────────────────────┼─────────────────────────────────────┘
                                 │
          ┌───────────────────���──┴──────────────────────┐
          │                                             │
    ┌─────▼──────────┐                         ┌──────▼─────────┐
    │ Marketplace DB │                         │   Vault DB     │
    │ (PostgreSQL)   │                         │ (PostgreSQL)   │
    ├────────────────┤                         ├────────────────┤
    │ - Users        │                         │ - Encrypted    │
    │ - Listings     │                         │   PII          │
    │ - Orders       │                         │ - KYC Data     │
    │ - Payments     │                         │ - SSN, ID Nums │
    │ - Ratings      │                         │ - Bank Data    │
    │ - Disputes     │                         │ - Passport     │
    └────────────────┘                         └────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│              EXTERNAL PAYMENT GATEWAYS & SERVICES                    │
├──────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │  Clictopay (SMT) │  │     Flouci       │  │  Manual/USSD     │  │
│  │ - REST API       │  │  - Wallet API    │  │  - D17 Gateway   │  │
│  │ - Visa/MC        │  │  - Wallet-to-    │  │  - USSD Confirm  │  │
│  │ - Card Payments  │  │    Wallet        │  │  - Telephone Ops │  │
│  │ - Webhooks       │  │  - Webhooks      │  │                  │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│           INFRASTRUCTURE - OVHcloud Public Cloud (OpenStack)         │
├──────────────────────────────────────────────────────────────────────┤
│  - Container Orchestration: Kubernetes (OVH Managed K8S)            │
│  - Object Storage: OVH Object Storage (S3-compatible)               │
│  - Network: VPC, Security Groups, Load Balancing                    │
│  - Monitoring: OVH Logs & Metrics                                   │
│  - CI/CD: GitHub Actions → OVH Container Registry                   │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. DATA FLOW ARCHITECTURE

### 2.1 User Registration & Verification Flow
```
User Registration
    ↓
Email Confirmation
    ↓
KYC Data Collection (Vault DB - Encrypted)
    ↓
Bio-Code Handshake (for Social Accounts)
    ↓
Identity Verification (Marketplace DB)
    ↓
Account Activated
```

### 2.2 Marketplace Listing & Sales Flow
```
Seller Lists Social Account
    ↓
Admin Verification (Back Office)
    ↓
Listing Published
    ↓
Buyer Initiates Purchase
    ↓
Payment Processing (Payment Factory)
    ├─→ Clictopay (Card)
    ├─→ Flouci (Wallet)
    └─→ Manual/USSD (Telephone)
    ↓
Payment Confirmation (Webhook)
    ↓
Account Transfer (Escrow Logic)
    ↓
Dispute Resolution (if needed)
    ↓
Transaction Settled
```

### 2.3 Payment Factory Flow
```
Payment Request
    ↓
Select Payment Method
    ├─ Clictopay REST API
    │  ├─ Card Details
    │  ├─ Tokenization
    │  └─ Webhook Response
    │
    ├─ Flouci Wallet API
    │  ├─ Wallet Lookup
    │  ├─ Transaction Init
    │  └─ Webhook Response
    │
    └─ Manual/USSD
       ├─ D17/USSD Code
       ├─ Operator Confirm
       └─ Manual Verification
    ↓
Transaction Status Update
    ↓
Settlement
```

---

## 3. DATABASE SCHEMA STRATEGY

### Marketplace Database (Public Schema)
- User Accounts & Profiles
- Social Account Listings
- Orders & Transactions
- Ratings & Reviews
- Disputes & Appeals
- Admin Activity Logs

### Vault Database (Encrypted Schema)
- PII (Names, Phone Numbers, Emails)
- KYC Documents (Encrypted Hashes)
- Bank Account Information
- Payment Method Details
- Passport/ID Numbers
- SSN Equivalents

**Encryption Method**: AES-256 (ChaCha20Poly1305 for authenticated encryption)

---

## 4. SECURITY ARCHITECTURE

### INPDP Compliance
- Data Localization: All data stored in Tunisia/EU
- PII Separation: Encrypted vault separate from main DB
- Access Control: RBAC with audit logging
- Data Retention: Automatic purge after compliance period
- User Rights: Right to be forgotten implementation

### Authentication & Authorization
- JWT Tokens (HS256/RS256)
- Refresh Token Rotation
- Session Management
- RBAC (Roles: Seller, Buyer, Admin, Moderator, Support)
- Bio-Code Verification for Sensitive Operations

### Encryption
- Transport: TLS 1.3+
- At Rest: AES-256 for vault DB
- Key Management: OVH Key Management Service
- Token Signing: RS256 asymmetric keys

---

## 5. DEPLOYMENT ARCHITECTURE

### OVHcloud Setup
```
Public Cloud Project
├── VPC Network
│   ├── Private Subnet (Backend Services)
│   └── Private Subnet (Databases)
├── Kubernetes Cluster
│   ├── Frontend Services (Next.js)
│   ├── Backend Services (NestJS)
│   └── Worker Services
├── PostgreSQL Managed Database (Primary)
├── PostgreSQL Managed Database (Vault)
├── Object Storage
├── Load Balancer
└── WAF/DDoS Protection
```

### Container Strategy
- Frontend: Node.js Alpine image (Next.js)
- Backend: Node.js Alpine image (NestJS)
- Database: Managed PostgreSQL (no containerization)
- Worker: Node.js for async jobs

---

## 6. MONITORING & OBSERVABILITY

- Logs: OVH Logs (ELK stack)
- Metrics: Prometheus + Grafana
- Tracing: Jaeger
- Alerts: Payment failures, KYC verification delays, dispute escalations
- Audit: All PII access logged with timestamps and user IDs

---

## 7. COMPLIANCE CHECKLIST

- [ ] INPDP Data Protection
- [ ] PCI-DSS Level 3 (for payment processing)
- [ ] Clictopay API Compliance
- [ ] Flouci API Compliance
- [ ] USSD Provider Compliance
- [ ] Anti-Money Laundering (AML) Screening
- [ ] Know Your Customer (KYC) Procedures
- [ ] Transaction Monitoring
- [ ] Fraud Detection Integration

---

## 8. SCALING STRATEGY

### Phase 1 (MVP) - This Build
- Single K8S cluster
- Managed PostgreSQL (Primary + Replica)
- CDN for static assets

### Phase 2 (Growth)
- Multi-region deployment
- Caching layer (Redis)
- Message queue (RabbitMQ/Kafka)
- Search engine (Elasticsearch)

### Phase 3 (Enterprise)
- Microservices decomposition
- Event sourcing
- CQRS pattern
- Multi-tenant architecture
