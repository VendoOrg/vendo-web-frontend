# VENDO Frontend - Next.js Architecture

## Overview

The Vendo marketplace frontend is built with **Next.js 16** and serves three main user types:

1. **Buyers** - Browse and purchase social media accounts
2. **Sellers** - List accounts for sale
3. **Admins** - Moderate platform, verify payments, resolve disputes

---

## Directory Structure

```
frontend/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx                          # Home/landing
│   │
│   ├── (public)/
│   │   ├── layout.tsx
│   │   ├── page.tsx                      # Marketplace listing
│   │   ├── listings/
│   │   │   ├── page.tsx                  # Browse listings
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx              # Listing detail
│   │   │   └── [id]/purchase/
│   │   │       └── page.tsx              # Checkout
│   │   ├── search/
│   │   │   └── page.tsx                  # Search results
│   │   └── auth/
│   │       ├── login/page.tsx
│   │       ├── register/page.tsx
│   │       └── verify-email/page.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx                  # User dashboard
│   │   │   ├── my-listings/
│   │   │   │   ├── page.tsx              # Seller listings
│   │   │   │   └── [id]/
│   │   │   │       └── edit.tsx
│   │   │   ├── my-orders/
│   │   │   │   ├── page.tsx              # Buyer orders
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx          # Order tracking
│   │   │   ├── my-wallet/
│   │   │   │   └── page.tsx              # Wallet & transactions
│   │   │   ├── disputes/
│   │   │   │   ├── page.tsx              # My disputes
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── account/
│   │   │   │   └── page.tsx              # Profile settings
│   │   │   ├── verification/
│   │   │   │   └── page.tsx              # KYC verification
│   │   │   └─��� support/
│   │   │       └── page.tsx              # Support tickets
│   │   │
│   │   └── sell/
│   │       ├── page.tsx                  # Create listing wizard
│   │       ├── [platform]/
│   │       │   ├── page.tsx              # Platform selection
│   │       │   ├── verify/
│   │       │   │   └── page.tsx          # Bio-code verification
│   │       │   └── complete/
│   │       │       └── page.tsx          # Review & submit
│   │
│   └── (admin)/
│       ├── layout.tsx
│       ├── admin/
│       │   ├── page.tsx                  # Admin dashboard
│       │   ├── listings/
│       │   │   ├── page.tsx              # Pending listings
│       │   │   └── [id]/
│       │   │       └── page.tsx          # Review listing
│       │   ├── payments/
│       │   │   ├── page.tsx              # Manual payments
│       │   │   └── [id]/
│       │   │       └── verify.tsx
│       │   ├── disputes/
│       │   │   ├── page.tsx              # Open disputes
│       │   │   └── [id]/
│       │   │       └── page.tsx          # Investigate dispute
│       │   ├── users/
│       │   │   ├── page.tsx              # User management
│       │   │   └── [id]/
│       │   │       └── page.tsx
│       │   ├── reports/
│       │   │   ├── page.tsx              # Moderation reports
│       │   │   └── [id]/
│       │   │       └── page.tsx
│       │   ├── audit-logs/
│       │   │   └── page.tsx              # Admin audit trail
│       │   └── settings/
│       │       └── page.tsx              # Platform settings
│       │
│       └── login/page.tsx                # Admin login
│
├── components/
│   ├── (ui)/                             # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   ├── badge.tsx
│   │   └── ... (other shadcn components)
│   │
│   ├── (layout)/
│   │   ├── header.tsx                    # Top navigation
│   │   ├── footer.tsx                    # Footer
│   │   ├── sidebar.tsx                   # Admin sidebar
│   │   ├── user-nav.tsx                  # User dropdown menu
│   │   └── breadcrumb.tsx                # Breadcrumb navigation
│   │
│   ├── (marketplace)/
│   │   ├── listing-card.tsx              # Listing display card
│   │   ├── listing-grid.tsx              # Grid of listings
│   │   ├── filter-sidebar.tsx            # Search/filter panel
│   │   ├── listing-detail.tsx            # Full listing view
│   │   ├── payment-selector.tsx          # Payment method chooser
│   │   ├── checkout-form.tsx             # Purchase form
│   │   └── order-tracker.tsx             # Order status tracker
│   │
│   ├── (dashboard)/
│   │   ├── wallet-card.tsx               # Wallet display
│   │   ├── transaction-list.tsx          # Transaction history
│   │   ├── order-list.tsx                # Orders table
│   │   ├── dispute-card.tsx              # Dispute display
│   │   ├── verification-status.tsx       # KYC status
│   │   └── listing-form.tsx              # Create/edit listing
│   │
│   ├── (admin)/
│   │   ├── listing-review.tsx            # Admin listing approval
│   │   ├── payment-verification.tsx      # Manual payment verify
│   │   ├── dispute-resolver.tsx          # Dispute resolution UI
│   │   ├── user-suspension.tsx           # User moderation
│   │   ├── stats-panel.tsx               # Dashboard statistics
│   │   └── audit-log-viewer.tsx          # Audit log display
│   │
│   └── (common)/
│       ├── loading-skeleton.tsx          # Loading state
│       ├── error-boundary.tsx            # Error handling
│       ├── confirm-dialog.tsx            # Confirmation dialog
│       ├── toast-notification.tsx        # Toast messages
│       └── modal.tsx                     # Generic modal
│
├── hooks/
│   ├── use-auth.ts                       # Authentication context
│   ├── use-api.ts                        # API communication
│   ├── use-wallet.ts                     # Wallet state
│   ├── use-listings.ts                   # Listing data
│   ├── use-orders.ts                     # Order management
│   └── use-pagination.ts                 # Pagination logic
│
├── lib/
│   ├── api.ts                            # API client setup
│   ├── auth.ts                           # Auth utilities
│   ├── payment.ts                        # Payment utilities
│   ├── validation.ts                     # Form validation
│   ├── formatting.ts                     # Format helpers
│   └── constants.ts                      # App constants
│
├── types/
│   ├── index.ts                          # Type definitions
│   ├── api.ts                            # API response types
│   ├── database.ts                       # Database entity types
│   └── form.ts                           # Form data types
│
├── middleware.ts                         # Next.js middleware
├── next.config.js                        # Next.js config
├── tailwind.config.ts                    # Tailwind CSS config
├── tsconfig.json                         # TypeScript config
├── package.json
└── README.md
```

---

## Key Features to Implement

### 1. Authentication System
- [ ] JWT token management
- [ ] Protected routes
- [ ] Session management
- [ ] Logout functionality
- [ ] Email verification flow

### 2. Marketplace Browsing
- [ ] Browse all listings
- [ ] Filter by platform (YouTube, TikTok, etc.)
- [ ] Filter by price range
- [ ] Sort by date, price, rating
- [ ] Search functionality
- [ ] View listing details
- [ ] See seller ratings

### 3. Purchase Flow
- [ ] Add to cart (optional)
- [ ] Initiate purchase
- [ ] Select payment method:
  - [x] Clictopay integration
  - [x] Flouci integration
  - [x] Manual/USSD with reference code
- [ ] Payment confirmation
- [ ] Order tracking

### 4. Seller Features
- [ ] Create new listing
- [ ] Social account verification (bio-code)
- [ ] Upload account credentials (encrypted)
- [ ] Set price and transfer method
- [ ] Manage active listings
- [ ] View orders and requests
- [ ] Track earnings/wallet

### 5. Wallet Management
- [ ] View balance
- [ ] Transaction history
- [ ] Withdraw funds
- [ ] Track pending amounts
- [ ] View payment methods

### 6. Dispute System
- [ ] File dispute
- [ ] Upload evidence
- [ ] Track dispute status
- [ ] Communicate with admin/other party
- [ ] View resolution

### 7. Admin Dashboard
- [ ] Listings to review
- [ ] Manual payments to verify
- [ ] Open disputes to investigate
- [ ] Users to moderate
- [ ] Reports to process
- [ ] Audit logs to view
- [ ] Platform statistics

---

## API Integration Points

### Authentication Endpoints
```javascript
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh-token
POST /api/auth/logout
POST /api/auth/verify-email
POST /api/auth/reset-password
```

### Marketplace Endpoints
```javascript
GET  /api/marketplace/listings
GET  /api/marketplace/listings/:id
POST /api/marketplace/listings
PUT  /api/marketplace/listings/:id
DELETE /api/marketplace/listings/:id

GET  /api/marketplace/listings/:id/verify
POST /api/marketplace/listings/:id/approve
POST /api/marketplace/listings/:id/reject
```

### Order Endpoints
```javascript
POST /api/marketplace/orders
GET  /api/marketplace/orders/:id
GET  /api/marketplace/orders/:id/status
POST /api/marketplace/orders/:id/cancel
```

### Payment Endpoints
```javascript
POST /api/marketplace/payments/initialize/:method
GET  /api/marketplace/payments/:id/status
POST /api/marketplace/payments/:id/refund
```

### Wallet Endpoints
```javascript
GET  /api/marketplace/wallet
GET  /api/marketplace/wallet/transactions
POST /api/marketplace/wallet/withdraw
```

### Admin Endpoints
```javascript
GET  /api/admin/moderation/listings/pending
GET  /api/admin/moderation/payments/pending
GET  /api/admin/moderation/disputes/open
GET  /api/admin/moderation/users
POST /api/admin/moderation/users/:id/suspend
GET  /api/admin/moderation/reports
GET  /api/admin/moderation/audit-logs
```

---

## Component Examples

### ListingCard Component
```tsx
// Display individual listing in grid
// Props:
// - listing: Listing data
// - onClick: Handle click
// - isLoading: Loading state
```

### CheckoutForm Component
```tsx
// Payment selection and order confirmation
// Features:
// - Payment method selector (Clictopay, Flouci, Manual)
// - Amount display
// - Confirm button
// - Error handling
```

### AdminListingReview Component
```tsx
// Admin listing approval interface
// Features:
// - Listing details display
// - Seller information
// - Bio-code verification status
// - Approve/Reject buttons
// - Notes input
```

---

## State Management Strategy

### Context API Usage
- `AuthContext` - User authentication state
- `WalletContext` - Wallet balance and transactions
- `AdminContext` - Admin moderation data

### Component-Level State
- Form inputs (React state)
- UI toggles (visibility, tabs)
- Loading states

### Data Fetching
- SWR for real-time data
- React Query for mutations
- Automatic cache invalidation

---

## Styling Approach

- **Tailwind CSS v4** for styling
- **shadcn/ui** components for consistency
- **Dark mode support** via Next.js theme
- **Responsive design** mobile-first
- **Custom animations** for transitions

---

## Performance Optimization

- Next.js Image optimization
- Code splitting by route
- Lazy loading for modals/dialogs
- Debouncing for search
- Request deduplication with SWR

---

## Security Considerations

- HTTPS only (handled by hosting)
- XSS protection (React escaping)
- CSRF tokens for mutations
- Secure cookie handling
- No sensitive data in localStorage
- JWT in secure httpOnly cookie

---

## Testing Strategy

### Unit Tests
- Form validation
- Utility functions
- Component rendering

### Integration Tests
- Auth flow (login → protected page)
- Payment flow (selection → confirmation)
- Listing creation flow

### E2E Tests
- Complete buyer journey (browse → checkout → payment)
- Seller listing creation
- Admin moderation workflow

---

## Phase 1 (MVP) Frontend Scope

✅ Essential Features:
- [x] Public listing browsing
- [x] Listing detail pages
- [x] Payment method selection
- [x] Basic checkout flow
- [x] User login/register
- [x] Admin listing review
- [x] Admin payment verification

⏳ Phase 2:
- [ ] Seller listing creation wizard
- [ ] Wallet dashboard
- [ ] Dispute filing and tracking
- [ ] User account settings
- [ ] Transaction history
- [ ] Ratings and reviews

---

## Development Workflow

1. **Create page/component file**
2. **Define TypeScript interfaces**
3. **Build component with shadcn/ui**
4. **Add API integration**
5. **Implement error handling**
6. **Test in browser**
7. **Optimize performance**
8. **Add accessibility (WCAG 2.1)**

---

**Note**: This is a structural blueprint. Actual implementation requires iterative development with user feedback and testing.
