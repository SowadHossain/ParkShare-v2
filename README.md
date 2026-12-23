<div align="center">

<img src="design/brand/board.png" alt="ParkShare brand board: logo, colours, type and signage" width="100%">

# Park in someone's driveway. By the hour.

**ParkShare** is a parking marketplace for Dhaka. Drivers book an unused driveway near where they're going; homeowners earn from space that would sit empty.

[![Live](https://img.shields.io/badge/LIVE-parkshare.sowadh.me-C8FF3D?style=for-the-badge&labelColor=0E0E0C)](https://parkshare.sowadh.me)
![React](https://img.shields.io/badge/React-18-C8FF3D?style=for-the-badge&labelColor=0E0E0C)
![Express](https://img.shields.io/badge/Node-Express-C8FF3D?style=for-the-badge&labelColor=0E0E0C)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-C8FF3D?style=for-the-badge&labelColor=0E0E0C)

<br/>

<img src="design/screenshots/home.png" alt="ParkShare home page" width="100%">

</div>

---

## Why ParkShare

Finding parking in Gulshan, Banani or Dhanmondi often means circling the block, while driveways a few metres away sit empty. ParkShare connects the two.

| For drivers | For hosts |
|---|---|
| See the price before you ask | Keep **85%** of every booking |
| Pay only for the hours you need | Approve or decline each request |
| Pay only after the host says yes | Set your own hours and price |
| Rate the space afterwards | Pause or remove a space when you like |

Every account is checked by an admin before it can book or host.

```
Request a time  →  Host approves  →  Driver pays  →  Park  →  Review
```

---

## What's new: the Black & Lime release

A full redesign of all four areas (public, driver, host, admin), plus a round of flow fixes.

- **New brand.** Logo, colours, type and voice, written up in the [brand kit](design/brand/README.md).
- **Every screen rebuilt** on one set of shared components, for both desktop and phone.
- **Booking, payment and ID-check flows repaired**, including refunds on cancellation.
- **Stripe webhook**, so a payment is recorded even if the driver closes the tab.
- **Fairer ratings:** a space's score counts only reviews about the host.
- **Safer defaults:** demo accounts show on the dev server only, and Docker seeds them only when asked.

---

## A look around

Screens from the app running with demo data.

### Drivers

<p><img src="design/screenshots/driver-home.png" alt="Driver home" width="49%"> <img src="design/screenshots/space.png" alt="A space" width="49%"></p>
<p><img src="design/screenshots/driver-bookings.png" alt="Driver bookings" width="49%"> <img src="design/screenshots/checkout.png" alt="Review booking" width="49%"></p>
<p><img src="design/screenshots/payment.png" alt="Card payment in test mode" width="49%"></p>

### Hosts

<p><img src="design/screenshots/host-home.png" alt="Host home" width="49%"> <img src="design/screenshots/host-spaces.png" alt="My spaces" width="49%"></p>
<p><img src="design/screenshots/host-requests.png" alt="Booking requests" width="49%"> <img src="design/screenshots/host-earnings.png" alt="Earnings" width="49%"></p>

### Admin

<p><img src="design/screenshots/admin-home.png" alt="Admin dashboard" width="49%"> <img src="design/screenshots/admin-id-requests.png" alt="ID requests" width="49%"></p>
<p><img src="design/screenshots/admin-users.png" alt="Users" width="49%"></p>

### Getting in

<p><img src="design/screenshots/sign-in.png" alt="Sign in" width="32%"> <img src="design/screenshots/sign-up.png" alt="Sign up" width="32%"> <img src="design/screenshots/how-it-works.png" alt="How it works" width="32%"></p>

### On a phone

<p><img src="design/screenshots/phone-home.png" alt="Home" width="24%"> <img src="design/screenshots/phone-driver-home.png" alt="Driver home" width="24%"> <img src="design/screenshots/phone-space.png" alt="A space" width="24%"> <img src="design/screenshots/phone-checkout.png" alt="Review booking" width="24%"></p>
<p><img src="design/screenshots/phone-bookings.png" alt="Driver bookings" width="24%"> <img src="design/screenshots/phone-host-home.png" alt="Host home" width="24%"> <img src="design/screenshots/phone-host-requests.png" alt="Booking requests" width="24%"> <img src="design/screenshots/phone-earnings.png" alt="Earnings" width="24%"></p>

---

## Features

**Driver:** map search by distance with price, vehicle size and rating filters; hourly booking in 15-minute steps; card payment (Stripe, test mode); booking history, cancellations and refunds; reviews and notifications.

**Host:** list a space step by step with photos; approve or decline requests; earnings and transaction history; edit, pause or remove spaces.

**Admin:** ID request queue with duplicate NID and plate warnings; user, space and review moderation; platform stats.

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast HMR, component portals |
| Styling | Tailwind CSS | Utility-first, consistent design tokens |
| Routing | React Router v6 | Nested layouts per role |
| Backend | Node.js + Express | Lightweight, all routes in one file |
| Database | Supabase (PostgreSQL) | Hosted Postgres with a REST API |
| Auth | JWT + Passport.js | Stateless; Google OAuth 2.0 support |
| Payments | Stripe | Payment intents, webhook and refunds |
| Uploads | Multer (local disk) | Avatar + spot image handling |
| Container | Docker + Compose | One-command local stack |

---

## Getting Started

### Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) project (free tier works)
- [Stripe](https://stripe.com) account (test mode)
- A Google Maps API key
- Google OAuth credentials — [console.cloud.google.com](https://console.cloud.google.com)

### Install & run

```bash
# 1. Clone
git clone https://github.com/SowadHossain/ParkShare-v2.git
cd ParkShare-v2

# 2. Install dependencies
cd server && npm install && cd ../client && npm install && cd ..

# 3. Add environment files (see below)

# 4. Run server/supabase_setup.sql in the Supabase SQL editor, then seed
(cd server && node seed.js)

# 5. Start dev servers (two terminals)
cd server && npm run dev      # → localhost:5000
cd client && npm run dev      # → localhost:5173
```

### Environment variables

**`server/.env`**
```env
PORT=5000
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_KEY=your_supabase_anon_key
JWT_SECRET=a_long_random_string
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx
STRIPE_SECRET_KEY=sk_test_xxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxx
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_API_KEY=your_maps_key
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxxx
```

### Existing databases

If your Supabase project was set up before the rating fix, run `server/migrations/002_rate_spaces_by_driver_reviews.sql` once in the SQL editor.

### Stripe webhook

The webhook marks a booking paid even if the driver closes the tab right after paying.

- **Live:** in the Stripe dashboard, add the endpoint `https://<your-api>/api/payments/webhook` for the `payment_intent.succeeded` event, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.
- **Local:** run `stripe listen --forward-to localhost:5000/api/payments/webhook` and use the secret it prints.

### Demo accounts

`node seed.js` creates demo accounts (admin included) with a public password, so never run it against a live database. The sign-in page offers them on the dev server only. Docker runs the seed only when `SEED_DEMO=true`, which `docker-compose.yml` sets for local use.

### Docker (optional)

```bash
docker-compose up --build
```

---

## KYC Flow

Every new account (email or Google) enters a **pending** state and cannot access the platform until an admin reviews their submission.

```
Register / Google signup
        │
        ▼
   Submit NID + license plate (drivers)
        │
        ▼
   ┌─────────────────────────────┐
   │  kyc_status = 'pending'     │  ← user sees "Application submitted" screen
   └─────────────────────────────┘
        │
        ▼
   Admin reviews at /admin/kyc-requests
        │
        ├── NID or plate already linked to another account? → 🔴 conflict badge shown
        │
        ├── APPROVE → kyc_status = 'approved' → notification sent → user can log in
        │
        └── REJECT  → kyc_status = 'rejected' → reason sent as notification
                            │
                            └── User can correct details and resubmit
```

> A partial unique index (`WHERE kyc_status = 'approved'`) means multiple people can submit the same NID for review, but only one can ever be approved — the database enforces it.

---

## Demo Accounts

> Run `node seed.js` first. Demo accounts are pre-approved and skip the KYC queue.

| Role | Email | Password |
|---|---|---|
| 🚗 Driver | `driver@demo.com` | `password123` |
| 🏠 Host | `host@demo.com` | `password123` |
| ⚙️ Admin | `admin@demo.com` | `password123` |

---

## Project Structure

```
ParkShare-v2/
│
├── client/                        # Vite + React
│   └── src/
│       ├── portals/
│       │   ├── Public/            # Home, Login, Register, KYC pages
│       │   ├── Driver/            # Dashboard, search, bookings, payments
│       │   ├── Host/              # Dashboard, spots, earnings
│       │   ├── Admin/             # Moderation, KYC requests, stats
│       │   └── Account/           # Profile, settings, notifications, reviews (driver + host)
│       ├── components/UI/         # Shared components (Button, Modal, Badge…)
│       ├── utils/                 # Data loading, formatting, map loader
│       └── context/AuthContext    # JWT auth + axios defaults
│
├── server/
│   ├── config/
│   │   ├── passport.js            # Google OAuth strategy
│   │   └── supabase.js            # Supabase client
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   └── roleMiddleware.js      # Role-based access control
│   ├── models/                    # Query helpers (User, Spot, Booking…)
│   ├── seed.js                    # Demo data seeder
│   └── index.js                   # All API routes
│
├── design/                        # Brand kit and screenshots
└── docker-compose.yml
```

---

## API Overview

```
POST  /api/auth/register              Sign up with email
POST  /api/auth/login                 Sign in
POST  /api/auth/complete-kyc          Submit KYC (Google OAuth users)
GET   /api/auth/google                Initiate Google OAuth

GET   /api/spots                      Search spots (public)
POST  /api/spots                      Create spot (host)
GET   /api/spots/:id/booked-slots     Availability check

POST  /api/bookings                   Create booking (driver)
POST  /api/bookings/:id/approve       Approve booking (host)
POST  /api/bookings/:id/reject        Reject booking (host)
PATCH /api/bookings/:id/cancel        Cancel and refund (driver, host or admin)

POST  /api/payments/create-intent     Create Stripe PaymentIntent
POST  /api/payments/confirm           Confirm payment + notify parties

GET   /api/admin/kyc-requests         List pending KYC submissions
POST  /api/admin/kyc-requests/:id/approve
POST  /api/admin/kyc-requests/:id/reject
GET   /api/admin/stats                Platform analytics
```

---

## Design Language

| Token | Value | Usage |
|---|---|---|
| `ink` | `#0E0E0C` | Primary text, dark backgrounds |
| `paper` | `#F6F4EE` | Page backgrounds, cards |
| `lime` | `#C8FF3D` | CTAs, highlights, active states |
| `muted` | `#605D54` | Secondary text, labels |
| Font (body) | DM Sans | All UI text |
| Font (mono) | JetBrains Mono | Prices, codes, stat labels |

---

<div align="center">

Built for **CSE482L — Software Development Project**  
North South University · Group 05 · Spring 2026

<br/>

[![NSU](https://img.shields.io/badge/NSU-CSE482-C8FF3D?style=flat-square&labelColor=0E0E0C)](https://northsouth.edu)

</div>
