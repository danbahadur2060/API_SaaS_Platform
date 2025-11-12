# AI SaaS Platform

A complete, production-ready SaaS platform for building and deploying AI-powered products with no infrastructure knowledge required.

## 🚀 Features

### Core Features
- **Multi-Tenant Architecture**: Row-level isolation for secure data separation
- **Authentication**: Email/password and OAuth (Google, GitHub) via NextAuth.js
- **AI Integration**: Support for OpenAI, Anthropic, and local models
- **Billing**: Stripe integration with subscription plans and usage-based pricing
- **Rate Limiting**: Redis-based rate limiting per subscription tier
- **Queue System**: Bull queues for background jobs and webhook delivery
- **Templates**: Marketplace with pre-built AI templates (Chatbot, Summarizer, Q&A, etc.)
- **Embeddable Widgets**: Generate embeddable scripts for easy integration
- **Usage Analytics**: Track API calls, tokens, and usage metrics
- **Logging System**: Comprehensive logging for debugging and monitoring

### User Features
- Dashboard with project overview and statistics
- Visual project editor with AI configuration
- Real-time playground to test AI models
- Public API endpoints with API key authentication
- Billing management with Stripe Customer Portal
- Usage tracking and quotas
- Project templates and deployment

### Admin Features
- User management
- Subscription management
- Usage analytics
- Template management
- System logs and monitoring

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Stripe account (for billing)
- OpenAI API key (for AI features)
- (Optional) Anthropic API key

## 🛠️ Installation

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd "C:\\Users\\danba\\OneDrive\\Desktop\\nextjs\\Ai software"

# Install dependencies
npm install
```

### 2. Setup Database and Redis

Using Docker (recommended):

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker ps
```

Or install manually:
- PostgreSQL: https://www.postgresql.org/download/
- Redis: https://redis.io/download

### 3. Configure Environment Variables

Create `.env` file from the template:

```bash
copy .env.example .env
```

Edit `.env` and configure:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ai_saas?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-random-secret-here-generate-with-openssl"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"

# Redis
REDIS_URL="redis://localhost:6379"

# AI Providers
OPENAI_API_KEY="sk-your-openai-api-key"
ANTHROPIC_API_KEY="sk-ant-your-anthropic-api-key"

# App Config
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"

# Admin
ADMIN_EMAIL="admin@example.com"
```

### 4. Generate NextAuth Secret

```bash
# On Windows PowerShell
$bytes = New-Object Byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

### 5. Setup Database Schema

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with templates
npx tsx prisma/seed.ts
```

### 6. Setup Stripe

1. Create a Stripe account at https://stripe.com
2. Get your API keys from Dashboard → Developers → API keys
3. Create products and prices:
   - Free: $0/month
   - Starter: $29/month
   - Pro: $99/month
   - Enterprise: $499/month
4. Set up webhook endpoint at `https://your-domain.com/api/webhooks/stripe`
5. Add webhook events:
   - customer.subscription.created
   - customer.subscription.updated
   - customer.subscription.deleted
   - invoice.paid
   - invoice.payment_failed

### 7. Setup OAuth Providers (Optional)

**Google OAuth:**
1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

**GitHub OAuth:**
1. Go to https://github.com/settings/developers
2. Create new OAuth App
3. Set callback URL: `http://localhost:3000/api/auth/callback/github`

## 🚀 Running the Application

### Development Mode

```bash
# Start Next.js development server
npm run dev

# In another terminal, start the worker (for background jobs)
npm run worker
```

The application will be available at `http://localhost:3000`

### Production Mode

```bash
# Build the application
npm run build

# Start production server
npm start

# Start worker in production
NODE_ENV=production npm run worker
```

## 📁 Project Structure

```
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding script
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   │   ├── auth/      # Authentication endpoints
│   │   │   ├── projects/  # Project CRUD & AI completion
│   │   │   ├── templates/ # Template marketplace
│   │   │   ├── billing/   # Stripe integration
│   │   │   └── webhooks/  # Webhook handlers
│   │   ├── auth/          # Auth pages (signin, signup)
│   │   ├── dashboard/     # Dashboard pages
│   │   └── page.tsx       # Landing page
│   ├── components/        # React components
│   ├── lib/
│   │   ├── ai/            # AI adapter layer
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── db.ts          # Prisma client
│   │   ├── redis.ts       # Redis client
│   │   ├── stripe.ts      # Stripe integration
│   │   ├── rate-limit.ts  # Rate limiting
│   │   └── queue.ts       # Queue system
│   └── types/             # TypeScript type definitions
├── .env.example           # Environment variables template
├── docker-compose.yml     # Docker services
├── package.json           # Dependencies
└── README.md             # This file
```

## 🔑 API Usage

### Authentication

All API requests (except public endpoints) require authentication via NextAuth session or API key.

### Create a Project

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=YOUR_SESSION_TOKEN" \
  -d '{
    "name": "My AI Chatbot",
    "description": "Customer support chatbot",
    "templateId": "TEMPLATE_ID"
  }'
```

### Complete AI Request

```bash
curl -X POST http://localhost:3000/api/projects/PROJECT_ID/complete \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=YOUR_SESSION_TOKEN" \
  -d '{
    "messages": [
      {
        "role": "user",
        "content": "Hello, how can you help me?"
      }
    ]
  }'
```

### Public API (with API Key)

```bash
curl -X POST http://localhost:3000/api/public/PROJECT_API_KEY/complete \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is AI?"
  }'
```

## 🎨 Customization

### Adding New AI Providers

Edit `src/lib/ai/adapter.ts` and implement the provider's API integration.

### Creating Custom Templates

Add templates via the admin panel or directly in `prisma/seed.ts`.

### Modifying Rate Limits

Edit `src/lib/rate-limit.ts` to adjust rate limit configurations per plan.

## 📊 Database Management

```bash
# Open Prisma Studio (visual database editor)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Reset database (⚠️ deletes all data)
npx prisma migrate reset
```

## 🐛 Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running: `docker ps`
- Check DATABASE_URL in `.env`
- Verify database exists: `psql -h localhost -U postgres -l`

### Redis Connection Issues

- Ensure Redis is running: `redis-cli ping`
- Check REDIS_URL in `.env`

### Stripe Webhook Issues

- Use Stripe CLI for local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Verify webhook secret matches STRIPE_WEBHOOK_SECRET

### Missing Dependencies

```bash
npm install @next-auth/prisma-adapter
```

## 🔒 Security Considerations

- Never commit `.env` file to version control
- Use strong, unique NEXTAUTH_SECRET
- Enable HTTPS in production
- Implement CORS policies
- Use environment-specific API keys
- Regular dependency updates: `npm audit`
- Implement proper RBAC for admin features

## 📈 Scaling & Production

### Performance Optimization

- Enable Next.js caching
- Use CDN for static assets
- Implement database connection pooling
- Redis clustering for high availability
- Horizontal scaling with load balancer

### Monitoring

- Implement application monitoring (Sentry, DataDog)
- Set up log aggregation (ELK Stack, Papertrail)
- Monitor database performance
- Track API response times
- Set up alerts for errors and downtime

### Deployment Options

- **Vercel**: Deploy with `vercel --prod`
- **Docker**: Use provided Dockerfile
- **AWS/GCP/Azure**: Deploy with container services
- **Kubernetes**: Scale with K8s manifests

## 🤝 Contributing

This is a production-ready template. Customize for your needs:

1. Fork the repository
2. Create feature branch
3. Make your changes
4. Test thoroughly
5. Submit pull request

## 📝 License

MIT License - feel free to use this for commercial projects.

## 🆘 Support

For issues or questions:
- Check documentation
- Review error logs
- Open GitHub issue
- Contact support

## 🎉 What's Next?

After setup:

1. **Create your first project** from the dashboard
2. **Test AI completion** in the playground
3. **Set up billing** and choose a plan
4. **Deploy your AI app** with the embed code
5. **Monitor usage** and analytics

Happy building! 🚀
