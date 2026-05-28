# LUXE Store — Setup, Run & Deploy Guide

## What You're Building

A full-stack premium eCommerce store deployed entirely on Cloudflare's free tier.

```
Browser → Cloudflare Pages (React frontend)
              ↓
         Cloudflare Worker (Hono API)
              ↓
         Cloudflare D1 (SQLite database)
```

---

## Prerequisites

Install these before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18 or higher | https://nodejs.org |
| Git | Any | https://git-scm.com |
| Wrangler CLI | Latest | `npm install -g wrangler` |

**Check your versions:**
```bash
node --version    # should show v18.x.x or higher
npm --version     # should show 8.x.x or higher
wrangler --version
```

---

## Part 1 — Run Locally

### Step 1 — Extract the project

```bash
# Extract the archive
tar -xzf luxe-store-final.tar.gz
cd luxe-store
```

On Windows (PowerShell):
```powershell
tar -xzf luxe-store-final.tar.gz
cd luxe-store
```

---

### Step 2 — Install dependencies

```bash
npm run install:all
```

This installs packages for both `client/` and `worker/` folders.

---

### Step 3 — Configure local secrets

Open `worker/.dev.vars` in any text editor and set your JWT secret:

```
JWT_SECRET=any-random-string-at-least-32-characters-long-abc123xyz

# Leave these as placeholders to use COD only (no Razorpay needed locally)
RAZORPAY_KEY_ID=rzp_test_placeholder
RAZORPAY_KEY_SECRET=placeholder_secret
```

> The JWT_SECRET can be anything — it just needs to be at least 32 characters long.
> You only need real Razorpay keys if you want to test online payments.

---

### Step 4 — Create and seed the local database

```bash
npm run db:setup
```

This runs two commands automatically:
1. Creates the SQLite database tables
2. Inserts 12 sample products + admin user

---

### Step 5 — Start the development servers

You need **two terminals** open at the same time:

**Terminal 1 — Start the API (Worker):**
```bash
npm run dev:worker
```
The API starts at → `http://localhost:8787`

**Terminal 2 — Start the frontend (React):**
```bash
npm run dev:client
```
The website starts at → `http://localhost:3000`

---

### Step 6 — Open the website

Go to: **http://localhost:3000**

You should see the LUXE store with a boot animation.

---

### Test accounts and data

**Admin login:**
- Email: `admin@luxe.store`
- Password: `Admin@123`

**Test coupon codes:**
- `LUXE10` — 10% off
- `LUXE20` — 20% off
- `WELCOME15` — 15% off
- `SAVE25` — 25% off

**Placing a test order:**
1. Add any product to cart
2. Go to cart → Checkout
3. Fill in the shipping address
4. Select **Cash on Delivery**
5. Click Place Order — works with no payment gateway

---

## Part 2 — Deploy to Cloudflare (Free)

### Step 1 — Create a Cloudflare account

Sign up free at: **https://cloudflare.com**

---

### Step 2 — Log in with Wrangler

```bash
wrangler login
```

This opens a browser window. Click "Allow" to authorize.

---

### Step 3 — Create a D1 database

```bash
wrangler d1 create luxe-db
```

You will see output like:
```
✅ Successfully created DB 'luxe-db'

[[d1_databases]]
binding = "DB"
database_name = "luxe-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Copy that `database_id` value.**

---

### Step 4 — Update wrangler.toml with your database ID

Open `worker/wrangler.toml` and replace `00000000-0000-0000-0000-000000000000` with your real ID in **both** the main section and `[env.dev]` section:

```toml
[[d1_databases]]
binding = "DB"
database_name = "luxe-db"
database_id = "PASTE-YOUR-REAL-ID-HERE"   ← change this
```

---

### Step 5 — Set production secrets

Run each command below and paste the value when prompted:

```bash
cd worker

# 1. JWT secret — generate a strong random string
wrangler secret put JWT_SECRET
# Paste: openssl rand -hex 32   (run this in another terminal to generate one)
# Or just type any long random string like: MyLuxeStoreSecret2025RandomXYZ123!

# 2. Razorpay keys (optional — skip if using COD only)
wrangler secret put RAZORPAY_KEY_ID
# Paste your key from: https://dashboard.razorpay.com/app/keys

wrangler secret put RAZORPAY_KEY_SECRET
# Paste your secret from: https://dashboard.razorpay.com/app/keys
```

> If you skip Razorpay keys, customers can still place orders using Cash on Delivery.

---

### Step 6 — Run migrations on the production database

```bash
cd worker
npx wrangler d1 migrations apply luxe-db
npx wrangler d1 execute luxe-db --file=./src/lib/seed.sql
```

This creates all tables and inserts the 12 sample products in production.

---

### Step 7 — Deploy the Worker (backend API)

```bash
cd worker
npx wrangler deploy
```

You will see:
```
✅ Deployed to: https://luxe-store-worker.YOUR-SUBDOMAIN.workers.dev
```

Note that URL — you'll need it in the next step.

---

### Step 8 — Deploy the frontend to Cloudflare Pages

**Option A — Via the Cloudflare Dashboard (easiest)**

1. Push your project to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a new repo on github.com, then:
   git remote add origin https://github.com/YOUR-USERNAME/luxe-store.git
   git push -u origin main
   ```

2. Go to **Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git**

3. Select your repository

4. Set build settings:
   - **Framework preset:** None
   - **Build command:** `npm install --prefix client && npm run build --prefix client`
   - **Build output directory:** `client/dist`
   - **Root directory:** `/` (leave blank)

5. Under **Environment variables**, add:
   - Name: `VITE_RAZORPAY_KEY_ID`
   - Value: your Razorpay publishable key (starts with `rzp_live_` or `rzp_test_`)

6. Click **Save and Deploy**

7. Your site will be at: `https://luxe-store.pages.dev` (or your custom domain)

---

**Option B — CLI deploy (no GitHub needed)**

```bash
# Build the frontend
cd client
npm run build

# Deploy to Pages
npx wrangler pages deploy dist --project-name luxe-store
```

---

### Step 9 — Connect Pages to Worker

After Pages deploys, you need to update two things:

**1. Update the Worker's allowed origins** — open `worker/wrangler.toml`:

```toml
[vars]
APP_URL         = "https://luxe-store.pages.dev"    ← your Pages URL
ALLOWED_ORIGINS = "https://luxe-store.pages.dev"    ← same URL
```

**2. Redeploy the Worker:**
```bash
cd worker
npx wrangler deploy
```

**3. Add Pages Function to proxy API calls** — create `client/functions/_middleware.js`:

```javascript
export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (url.pathname.startsWith('/api/')) {
    const workerUrl = 'https://luxe-store-worker.YOUR-SUBDOMAIN.workers.dev'
    const newUrl = workerUrl + url.pathname + url.search
    return fetch(newUrl, context.request)
  }
  return context.next()
}
```

Replace `YOUR-SUBDOMAIN` with your actual worker subdomain.

---

## Folder Structure

```
luxe-store/
├── client/                  Frontend (React + Vite + Tailwind)
│   ├── public/
│   │   └── _redirects       Makes React Router work on Cloudflare Pages
│   ├── src/
│   │   ├── App.jsx          All routes defined here
│   │   ├── components/      Navbar, Footer, ProductCard, Skeleton
│   │   ├── context/         Auth (login/logout/JWT) and Cart (localStorage)
│   │   ├── pages/           One file per page
│   │   │   ├── HomePage.jsx
│   │   │   ├── ProductsPage.jsx
│   │   │   ├── ProductDetailPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── CheckoutPage.jsx  ← COD + Razorpay
│   │   │   ├── LoginPage.jsx     ← Also exports RegisterPage
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── OrdersPage.jsx    ← Also exports OrderDetailPage
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminProducts.jsx
│   │   │       ├── AdminOrders.jsx
│   │   │       └── AdminUsers.jsx
│   │   └── utils/
│   │       └── data.js      Sample products + helper functions
│   ├── .env.local           Frontend environment variables
│   ├── tailwind.config.js
│   └── vite.config.js       Proxies /api to worker in dev
│
├── worker/                  Backend (Cloudflare Worker + Hono)
│   ├── src/
│   │   ├── index.ts         All API routes in one file (auth, products, orders, payments, admin)
│   │   └── lib/
│   │       ├── migrations/
│   │       │   └── 0001_initial_schema.sql  Database tables
│   │       └── seed.sql     Sample products + admin user
│   ├── .dev.vars            Local secrets (never commit this)
│   ├── wrangler.toml        Cloudflare config
│   └── tsconfig.json
│
└── package.json             Root scripts
```

---

## All Available Routes

| URL | Page | Auth required |
|-----|------|--------------|
| `/` | Home | No |
| `/products` | Product listing | No |
| `/products/:id` | Product detail | No |
| `/cart` | Shopping cart | No |
| `/wishlist` | Wishlist | No |
| `/login` | Login | No (redirects if logged in) |
| `/register` | Register | No (redirects if logged in) |
| `/checkout` | Checkout | Yes |
| `/profile` | User profile | Yes |
| `/orders` | Order history | Yes |
| `/orders/:id` | Order detail | Yes |
| `/order-success` | Order confirmation | Yes |
| `/admin` | Admin dashboard | Admin only |
| `/admin/products` | Manage products | Admin only |
| `/admin/orders` | Manage orders | Admin only |
| `/admin/users` | View users | Admin only |

---

## API Endpoints

All API routes start with `/api`

| Method | Path | Auth | What it does |
|--------|------|------|-------------|
| POST | /api/auth/register | — | Create account |
| POST | /api/auth/login | — | Login, returns JWT token |
| GET | /api/auth/me | JWT | Get current user |
| PUT | /api/auth/profile | JWT | Update name/phone |
| PUT | /api/auth/change-password | JWT | Change password |
| GET | /api/products | — | List products (filter/sort/search) |
| GET | /api/products/featured | — | Featured products |
| GET | /api/products/:id | — | Single product |
| POST | /api/orders | JWT | Place order |
| GET | /api/orders/my-orders | JWT | My order history |
| GET | /api/orders/:id | JWT | Order detail |
| GET | /api/orders/:id/track | JWT | Tracking timeline |
| POST | /api/payments/razorpay/create-order | JWT | Create Razorpay order |
| POST | /api/payments/verify-coupon | — | Validate coupon code |
| POST | /api/newsletter | — | Subscribe to newsletter |
| GET | /api/admin/stats | Admin | Dashboard KPIs |
| GET | /api/admin/products | Admin | All products |
| POST | /api/admin/products | Admin | Create product |
| PUT | /api/admin/products/:id | Admin | Update product |
| DELETE | /api/admin/products/:id | Admin | Deactivate product |
| GET | /api/admin/orders | Admin | All orders |
| PUT | /api/admin/orders/:id | Admin | Update order status |
| GET | /api/admin/users | Admin | All users |

---

## Add Razorpay (Optional)

The site works fully with Cash on Delivery and no payment keys needed.
To enable online payments:

1. Sign up at **https://razorpay.com** (free)
2. Go to **Dashboard → Settings → API Keys → Generate Test Key**
3. Copy your Key ID (starts with `rzp_test_`) and Key Secret

**For local dev** — add to `worker/.dev.vars`:
```
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
```

**For production** — run:
```bash
cd worker
wrangler secret put RAZORPAY_KEY_ID
wrangler secret put RAZORPAY_KEY_SECRET
```

And add to Cloudflare Pages environment variables:
```
VITE_RAZORPAY_KEY_ID = rzp_test_xxxxxxxxxxxx
```

---

## Troubleshooting

**`npm run install:all` fails**
```bash
# Install each folder separately
npm install --prefix client
npm install --prefix worker
```

**`wrangler: command not found`**
```bash
npm install -g wrangler
# then retry
```

**Worker starts but React shows blank page / 404 on /api calls**

Make sure both servers are running. The React app (port 3000) proxies `/api/*`
to the Worker (port 8787). If the Worker isn't running, API calls will fail silently.

**`D1_ERROR: no such table`**

The database wasn't seeded. Run:
```bash
npm run db:setup
```

**Login says "Invalid email or password"**

The seed data creates the admin user on first run. If you already ran `db:setup`
and it didn't create the user, run:
```bash
cd worker
npx wrangler d1 execute luxe-db --local --file=./src/lib/seed.sql
```

**Razorpay button does nothing**

This is expected if your `.dev.vars` has the placeholder keys.
The checkout will show an error message and ask you to use COD instead.
Add real Razorpay test keys to enable it.

**Pages show 404 on refresh after deploying to Cloudflare**

Make sure the `client/public/_redirects` file exists with this content:
```
/*    /index.html   200
```
This tells Cloudflare Pages to serve `index.html` for all routes so React Router works.

**CORS errors in browser console**

The Worker's `ALLOWED_ORIGINS` must include your frontend URL.
Update `worker/wrangler.toml` and redeploy:
```toml
[vars]
ALLOWED_ORIGINS = "https://your-site.pages.dev"
```

---

## Cloudflare Free Tier Limits

Everything runs within Cloudflare's free tier:

| Service | Free Allowance |
|---------|---------------|
| Pages | Unlimited sites, 500 builds/month |
| Workers | 100,000 requests/day |
| D1 Database | 5 GB storage, 25M reads/day |
| R2 Storage | 10 GB storage (for images) |

For a small to medium store, the free tier is more than enough.

---

## Quick Reference

```bash
# Local development
npm run install:all      # Install all packages
npm run db:setup         # Create + seed local database
npm run dev:worker       # Start API on :8787
npm run dev:client       # Start React on :3000

# Production deployment
wrangler d1 migrations apply luxe-db          # Create DB tables
wrangler d1 execute luxe-db --file=worker/src/lib/seed.sql  # Seed data
cd worker && npx wrangler deploy              # Deploy API
cd client && npm run build                    # Build frontend
npx wrangler pages deploy client/dist --project-name luxe-store  # Deploy frontend
```
