# Vagaza Hospitality

A production-ready, direct-booking platform for **Vagaza Hospitality** — managing 100+ rental villas and chalets across Egypt's North Coast, Ain Sokhna and beyond. Built to feel like a luxury hotel group site, operate like Airbnb, and scale to thousands of units.

![logo](public/logo.svg)

## Tech stack

| Layer     | Choice                                                   |
| --------- | -------------------------------------------------------- |
| Framework | **Next.js 14** (App Router, React Server Components)     |
| Styling   | **TailwindCSS** with a custom luxury palette (sand/gold) |
| API       | Next.js Route Handlers (RESTful)                         |
| Database  | **PostgreSQL** via **Prisma ORM**                        |
| Auth      | JWT sessions (HttpOnly cookie) with role-based access    |
| Email     | Nodemailer (SMTP) — swap for any transactional provider  |
| Payments  | Stripe-ready fields already on `Booking`                 |

## Features

### Public website
- Luxury hotel-style homepage with hero, featured stays, destinations
- Property listing with filters (location, dates, guests, max price)
- Rich property detail pages (gallery, amenities, rates, map)
- Real-time availability and price quote on the booking panel
- WhatsApp quick-book button (pre-filled message) on every property
- SEO metadata per page, OpenGraph images, clean `/properties/<slug>` URLs

### Booking engine
- Date-range availability check that prevents overlaps with **pending and confirmed** bookings, plus admin-blocked ranges
- Atomic insert inside a Prisma transaction to eliminate double-booking race conditions
- Pricing engine with:
  - Weekday base rate
  - Weekend multiplier or explicit weekend price (Fri/Sat by Egypt convention)
  - Seasonal / peak overrides (fixed price or multiplier)
  - Holiday overrides
  - Long-stay discounts
- Admin can also manually block dates (maintenance, owner stays)
- Email to guest **and** admin on new booking request; confirmation email on approval

### Admin dashboard
- Secure JWT login (`/admin/login`)
- Stats: properties, bookings, pending approvals, confirmed revenue, 30-day occupancy
- Bookings table with approve / reject / cancel actions (filterable by status)
- Property CRUD with amenities, gallery (image URLs), pricing
- 45-day portfolio calendar — click to block/unblock dates per unit
- Role-based: `ADMIN` (full) / `STAFF` (manage bookings) / `GUEST`

## Project structure

```
prisma/
  schema.prisma          # User, Property, PropertyImage, Booking, PricingRule, BlockedDate
  seed.ts                # Admin user + demo properties
public/
  logo.svg  logo-mark.svg
src/
  app/
    page.tsx             # homepage
    properties/          # listing + detail
    booking/confirmation # post-request landing
    admin/
      login/             # standalone login screen
      (dashboard)/       # protected admin shell (sidebar + auth gate)
        page.tsx         # dashboard home
        bookings/
        properties/
        calendar/
    api/
      auth/              # login, logout, me
      properties/        # list, detail, availability, quote
      bookings/          # public booking creation (atomic double-booking guard)
      admin/             # dashboard, bookings, properties, blocked-dates
  components/            # layout, property, booking UI primitives
  lib/
    prisma.ts            # Prisma singleton
    auth.ts              # JWT sign/verify, bcrypt, requireRole()
    pricing.ts           # priceStay() — the pricing engine
    availability.ts      # isRangeAvailable(), getUnavailableRanges()
    email.ts             # SMTP booking + confirmation emails
    utils.ts             # formatCurrency, formatDate, date math, WhatsApp link
    api.ts               # shared JSON helpers + error handler
  middleware.ts          # redirects unauthenticated admin traffic to /admin/login
```

## Data model (high-level)

```
User (ADMIN / STAFF / GUEST)
Property ── PropertyImage[], PricingRule[], BlockedDate[], Booking[]
Booking (PENDING → CONFIRMED / REJECTED / CANCELLED / COMPLETED)
PricingRule (SEASONAL | WEEKEND | HOLIDAY | LAST_MINUTE | LONG_STAY)
```

All monetary values are stored as **integer minor units** (piastres) to avoid floating-point drift. Default currency is `EGP`.

## Setup — step by step

### 1. Prerequisites
- Node.js 18.17+ (Node 20 LTS recommended)
- PostgreSQL 14+
- npm (or pnpm / yarn — examples use npm)

### 2. Install
```bash
git clone <this-repo>
cd Vagaza-website-
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
- `DATABASE_URL` — your Postgres connection string
- `JWT_SECRET` — run `openssl rand -base64 48` and paste the result
- `NEXT_PUBLIC_SITE_URL` — e.g. `https://book.vagaza.com`
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — international format, no `+` (e.g. `201000000000`)
- `SMTP_*` — optional; logs a warning if unset and skips emails in dev
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — initial admin credentials

### 4. Database
```bash
# create tables
npx prisma db push

# (or run migrations in production)
# npx prisma migrate deploy

# seed admin user + demo properties
npm run db:seed
```

### 5. Run locally
```bash
npm run dev
```
- Public site: <http://localhost:3000>
- Admin login: <http://localhost:3000/admin/login>

Default admin (from `.env`):
```
admin@vagaza.com / ChangeMe123!
```

### 6. Build for production
```bash
npm run build
npm start
```

## Common operations

- **Add a property** → `/admin/properties/new`
- **Approve a booking** → `/admin/bookings` → "Approve"
- **Block a date** → `/admin/calendar` → click the free cell
- **Seasonal pricing** → insert `PricingRule` rows (the engine already applies them; seeds include a Summer Peak example)

## Booking flow (guest)

1. Guest browses `/properties`, filters by location/dates/guests
2. Opens a property → sees gallery, amenities, pricing, map
3. Picks dates → booking panel fetches `/api/properties/[slug]/quote` → live total
4. Submits guest info → `POST /api/bookings`
   - Runs inside a DB transaction:
     - Re-checks availability (prevents race conditions)
     - Creates `Booking` with status `PENDING`
   - Fires booking-requested emails to guest + admin
5. Guest lands on `/booking/confirmation?ref=...`
6. Admin approves in `/admin/bookings` → guest receives confirmation email

## Scaling to 1000+ units

- Pagination is applied at 200 rows for admin tables (easy to swap for cursor-based infinite scroll)
- Public listing uses server components and Postgres filters — no client-side full scans
- Booking availability uses indexed queries on `(propertyId, checkIn, checkOut)`
- Images are served from any CDN you configure in `next.config.js` (Unsplash/Cloudinary/S3/Supabase are pre-allowed)
- Prisma singleton pattern prevents connection leaks on hot-reload

## Security notes

- Passwords hashed with **bcrypt (12 rounds)**
- JWT signed with HS256; session cookie is **HttpOnly**, **SameSite=Lax**, `Secure` in production
- All admin API routes gated by `requireRole(["ADMIN"...])`
- Zod validates every incoming payload
- Middleware gates `/admin/*` at the edge before pages even render

## Future extensions (intentionally not included)

- Stripe / Paymob integration (fields already on `Booking`)
- S3 / Cloudinary upload UI (current admin accepts image URLs — perfect for any CDN)
- Multi-currency switcher
- Guest self-service portal and review system

---

© Vagaza Hospitality
