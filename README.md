# ✨ Lola Studio – Premium Artisanal E-Commerce Platform

**Crafted with Intention.**

Lola Studio is a premium, full-stack e-commerce platform designed to deliver an elegant and immersive online shopping experience. Built around a unique spiritual aesthetic and artisanal luxury, the platform combines a modern consumer storefront with a powerful administrative dashboard.

The system enables customers to explore products, manage their accounts, place orders, and communicate with the support team, while administrators can efficiently manage products, categories, orders, inventory, customers, staff permissions, and customer inquiries.

The platform is developed using **Next.js 15, TypeScript, Tailwind CSS v4, and Firebase**, with a focus on performance, scalability, security, and exceptional user experience.

---

## 🌐 Brand & Digital Presence

**Business Name:** Lola Studio

Connect with Lola Studio through its official social media channels:

- **Facebook:** [Lola Studio](https://www.facebook.com/share/1BHPwwgVWa/)
- **Instagram:** [@lola_studio_21](https://www.instagram.com/lola_studio_21)
- **TikTok:** [@lolastudio21](https://www.tiktok.com/@lolastudio21)

---

## ✨ Key Features

### 🛍️ Customer Storefront

- Premium, dark-mode-first user interface.
- Modern and responsive design for desktop, tablet, and mobile devices.
- Smooth page transitions and scroll animations using GSAP.
- Dynamic product listings and product detail pages.
- Product discovery and category-based browsing.
- Immersive shopping experience with elegant visual elements.

#### 👤 Customer Account Management

- Secure customer authentication using Firebase Authentication.
- Personalized customer dashboard.
- Manage personal information and contact details.
- Manage customer identity (Soul Name).
- View and track order history.
- Monitor order progress and status.
- Authenticated customer messaging and support inquiries.

### 🛡️ Admin Dashboard

A comprehensive administrative dashboard designed to simplify daily business operations.

**Dashboard Management**
- Centralized business management interface.
- Role-based dashboard access.
- Permission-controlled administrative modules.

**Product Management**
- Create, view, update, and delete products.
- Manage product information and pricing.
- Organize products into categories.

**Category Management**
- Create and manage product categories.
- Update category information.
- Organize storefront product collections.

**Order Management**
- View and manage customer orders.
- Track order processing and fulfillment.
- Update order statuses.
- Monitor order information.

**Inventory Management**
- Monitor available stock levels.
- Manage product inventory.
- Keep track of stock availability.

**Customer Management (CRM)**
- View registered customers.
- Access customer information.
- Monitor customer order counts.
- View total customer spending.
- Identify repeat customers.

**Customer Support Inbox**
- Receive customer inquiries.
- View and manage customer conversations.
- Real-time messaging functionality.
- Secure communication between customers and support staff.

### 🔐 Role-Based Access Control (RBAC)

Lola Studio implements a flexible, custom permission-based access control system.

**Built-in Roles:**
- Manager
- Support
- Fulfillment

**Custom Roles:**
- Create and manage custom administrative roles.
- Assign specific permissions to individual roles.
- Control access to administrative modules and operations.

**Permission Examples:**
- `dashboard:read`
- `orders:write`
- `messages:delete`

Access is controlled using a permission-based authorization pattern:

`hasPermission('module:action')`

This ensures that each staff member can access only the functionality required for their responsibilities.

### 🔒 Security

- Firebase Authentication.
- Firebase JWT token verification.
- Custom authentication middleware.
- Protected API routes.
- Server-side permission validation.
- Role-based administrative access.
- Secure customer messaging.
- Firebase Custom Claims for authorization.

---

### 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | Next.js 15 (App Router) |
| Programming Language | TypeScript |
| UI Library | React |
| Styling | Tailwind CSS v4 |
| Animations | GSAP |
| Icons | Lucide React |
| Authentication | Firebase Authentication |
| Database | Firebase Firestore |
| Authorization | Firebase Custom Claims |
| Backend | Next.js API Routes |
| Runtime | Node.js |
| Package Manager | npm |
| Version Control | Git & GitHub |

---

### 🏗️ System Architecture

Lola Studio follows a modern full-stack architecture using Next.js and Firebase.

**Frontend Layer**
- Next.js App Router
- React components
- TypeScript
- Tailwind CSS
- GSAP animations

**Backend Layer**
- Next.js API Routes
- Custom authentication middleware
- Firebase Admin SDK
- Permission-based authorization

**Data Layer**
- Firebase Firestore
- Customer records
- Product and category information
- Orders and inventory
- Customer messages
- Administrative roles and permissions

**Authentication & Security Layer**
- Firebase Authentication
- JWT verification
- Firebase Custom Claims
- Role-Based Access Control (RBAC)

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
