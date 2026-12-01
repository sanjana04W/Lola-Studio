# Lola Studio — Artisanal Zen & Home Decor E-Commerce

An e-commerce storefront and operations admin panel for **Lola Studio** (Negombo, Sri Lanka), specializing in handcrafted mineral-cast Buddha statues, organic zen home decor, incense holders, and gift sets with **Islandwide Cash on Delivery (COD)** and SMS OTP verification.

---

## Tech Stack

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router, React 18, TypeScript)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) (`Playfair Display` serif + `Inter` sans)
- **Icons & Effects:** `lucide-react`, `canvas-confetti`
- **Backend & Persistence:** Firebase (`firebase` Auth & Firestore) with local-first `localStorage` cache/fallback & live event syncing (`lola:store-updated`)
- **Notifications / OTP:** SMS OTP verification (`/api/send-otp`, `/api/verify-otp`) via Notify.lk / Twilio / custom SMS gateway, plus `nodemailer`

---

## Features

### Storefront
- **Home (`/`)**: Hero banner, curated category showcase, featured creations with category filter pills, brand story, social proof & live customer testimonials, and FAQ accordion.
- **Shop & Product Details (`/shop`, `/product/[id]`)**: Category & subcategory filtering, search, sorting, in-stock filter, and multi-image product detail views.
- **Shopping Bag & Cart (`/cart`)**: Slide-out `CartDrawer` and dedicated bag page with live free-delivery threshold meter.
- **Customer Accounts (`/login`, `/register`, `/profile`)**: Split-screen Sign In & Create Account pages (email/password & Google OAuth) and a Customer Profile portal with Account Overview, Order History, and delivery address Settings.
- **COD Checkout (`/checkout`, `/order-success/[id]`)**: Prompt to create an account or sign in before completing an order, Sri Lanka district-based COD delivery fee calculation, 6-digit SMS OTP verification, and confetti order receipt page.
- **About, Contact & Policies (`/about`, `/contact`, `/policies/*`)**: Studio details, direct WhatsApp links, Contact Us inquiry form connected live to the admin panel, and Shipping / Returns / Terms / Privacy pages.

### Admin Operations Panel (`/admin`)
Standalone admin portal protected by role-based access control (**Owner**, **Manager**, **Order Staff**):
- **Dashboard (`/admin`)**: Real-time revenue, order counts, pending review alerts, low-stock monitor, quick actions, and Firestore database seeder.
- **Order Management (`/admin/orders`)**: Search, status filter tabs (`Pending`, `Processing`, `Dispatched`, `Delivered`, `Cancelled`), status update modal, and order details.
- **Product Catalog (`/admin/products`)**: Full CRUD for products, pricing, stock, categories, publish/featured toggles, and studio image selector.
- **Featured Products (`/admin/featured`)**: Toggle homepage featured items.
- **Master Data (`/admin/categories`)**: Edit category taxonomy, descriptions, subcategories, and quick-adjust low-stock SKUs.
- **Stock & Inventory (`/admin/inventory`)**: Real-time `+` / `-` stock adjustments and low-stock alerts.
- **Promotions & Offers (`/admin/promotions`)**: Create, edit, toggle status, and delete promo codes.
- **Analytics (`/admin/analytics`)**: Sales performance metrics and order/category breakdowns.
- **Testimonials (`/admin/testimonials`)**: Add, edit, delete, and publish/hide customer reviews synced live to the homepage.
- **Delivery & Shipping (`/admin/shipping`)**: Configure Colombo, outstation COD rates, and free-delivery threshold.
- **Audit Logs (`/admin/logs`)**: Administrative activity log view.
- **User Management (`/admin/customers`)**: Backend Staff Profiles with 3-role RBAC permissions editor (**Owner**, **Manager**, **Order Staff**) plus Customer Accounts directory.
- **Messages (`/admin/messages`)**: Two-panel inbox receiving live Contact Us inquiries, with status workflow, internal notes, email/WhatsApp actions, and live topbar notifications.
- **System Settings (`/admin/settings`)**: Store name, contact info, announcement banner, COD fees, pixel IDs, and database sync.

---

## Project Structure

```text
src/
├── app/
│   ├── about/                  # Brand story & artisan craft page
│   ├── admin/                  # Standalone admin operations panel (14 sections + login)
│   ├── api/
│   │   ├── send-otp/           # SMS OTP dispatch endpoint
│   │   └── verify-otp/         # SMS OTP verification endpoint
│   ├── cart/                   # Shopping bag page
│   ├── checkout/               # COD checkout with account prompt & SMS OTP
│   ├── contact/                # Contact Us form synced to /admin/messages
│   ├── login/                  # Customer Sign In page
│   ├── order-success/[id]/     # Order confirmation & receipt page
│   ├── policies/               # shipping, returns, terms, privacy
│   ├── product/[id]/           # Product detail view
│   ├── profile/                # Customer profile, order history & settings
│   ├── register/               # Customer Create Account page
│   ├── shop/                   # Full product catalog with filters
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                # Storefront homepage
├── components/
│   ├── home/                   # HeroBanner, CategoryShowcase, FeaturedProducts, BrandStory, SocialProof
│   ├── layout/                 # Navbar, Footer, CartDrawer, StoreLayoutWrapper, ZenBackgroundAnimation
│   └── product/                # ProductCard, ProductModal
├── context/
│   ├── AuthContext.tsx         # Admin RBAC + storefront customer authentication
│   └── CartContext.tsx         # Shopping cart state
├── lib/
│   ├── firebase.ts             # Firebase app, Auth & Firestore setup
│   ├── initialData.ts          # Initial categories, curated products, Sri Lanka districts & settings
│   ├── pixel.ts                # Meta / TikTok pixel event helpers
│   └── rbac.ts                 # 3-role RBAC permission definitions & route access helpers
├── services/
│   └── storeService.ts         # Products, categories, orders, settings, promos, testimonials & messages
└── types/
    └── index.ts                # Shared TypeScript interfaces
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root with your Firebase, SMS OTP, and analytics configuration:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Analytics (Optional)
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=

# SMS OTP Gateway (Optional — choose Notify.lk, Twilio, or custom gateway)
NOTIFYLK_USER_ID=
NOTIFYLK_API_KEY=
NOTIFYLK_SENDER_ID=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

SMS_GATEWAY_URL=
SMS_GATEWAY_API_KEY=
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront or [http://localhost:3000/admin](http://localhost:3000/admin) for the admin panel.

### 4. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build application for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npx tsc --noEmit` | Run TypeScript type check |
