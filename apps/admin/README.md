# Cyrenza Admin Panel

Admin dashboard for managing the Cyrenza platform. This is a sales-led system where accounts are provisioned by the sales team after qualification.

## 🚀 Features

- **User Management**: Create and manage customer accounts
- **Tenant Management**: Manage enterprise tenant environments  
- **Analytics**: Monitor platform usage and performance
- **Settings**: Configure admin panel preferences

## 🏗️ Architecture

- **Framework**: Next.js 16 + React 19 + TypeScript
- **Routing**: Next.js App Router
- **State**: Zustand
- **Styling**: Tailwind CSS (consistent with workspace/marketing apps)
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod

## 📡 API Integration

Connects to backend at `https://api.cyrenza.com/api/v1`:

- `POST /auth/login` - Admin authentication
- `POST /auth/admin/create-user` - Create customer accounts
- `GET /users` - List all users
- `POST /tenants` - Create enterprise tenants
- `GET /admin/stats/*` - Analytics and metrics

## 🔒 Security

- Separate authentication from customer login
- JWT token-based auth
- Admin role verification (super_admin)
- All actions logged and monitored

## 💻 Development

```bash
# Install dependencies (from monorepo root)
pnpm install

# Run admin app only
pnpm dev:admin

# Run all apps
pnpm dev

# Build admin app
pnpm build:admin
```

Admin panel runs on **port 3010** by default.

## 🎯 Key Workflows

### Creating a Customer Account

1. Admin logs into admin panel
2. Clicks "Create New User"
3. Fills out customer information:
   - Name, email, company
   - Subscription tier
   - Token limits
4. System generates secure password
5. Admin sends credentials to customer via secure channel
6. Customer logs in at `https://cyrenza.com/auth/login`

### Tenant Management

- Create isolated database schemas for enterprise customers
- Multi-tenant isolation (each customer's data completely separate)
- Monitor usage and performance per tenant

## 🎨 Design Principles

- **Consistent**: Matches workspace/marketing apps design
- **Minimal**: Clean, uncluttered interface
- **Fast**: Quick actions, keyboard shortcuts
- **Safe**: Confirmation dialogs, audit logging

## 📦 Build

```bash
# Production build
pnpm build:admin

# Output: apps/admin/dist/
```

## 🌐 Deployment

Deploy to: `admin.cyrenza.com`

Environment variables needed:
- `VITE_API_URL`
- `VITE_API_BASE_URL`
- `VITE_APP_URL`

---

**Note**: This is a secure admin portal. All actions are logged and monitored for SOC2 compliance.
