# Shree Vinayak Tour and Travels

Complete full-stack travel agency booking, enquiry CRM, and tour management platform built with React, TypeScript, Tailwind CSS, Express, and Firebase (Cloud Firestore + Google Auth).

- **Phone / WhatsApp:** +91 9099455155
- **Email:** Vinayaktour.75@gmail.com

---

## Features Included

- **22 Public Pages & SEO Routes:** Home, About, Domestic Tours, International Tours, All Packages, Group Tours, Upcoming Departures (with seat inventory), Destination Details, Package Details, Advance Booking (with receipt upload validation), 5-Step Custom Travel Enquiry, Customer Reviews (admin-moderated), Travel Gallery, Travel Blog, Travel Guide, FAQs (FAQPage JSON-LD), Contact Us (with QR code), and Legal Policies.
- **Admin Operations Dashboard (`/admin`):** Role-verified Google Sign-In portal for managing Domestic/International/Group packages, Destinations, Upcoming Group Departures, Bookings & atomic seat deductions, Enquiries CRM & Lead Conversion, Customers, Moderated Reviews, Gallery, Blogs, Offers, FAQs, Email Templates, Website Settings, Audit Logs, and CSV exports.
- **Automated Notifications & SEO:** Built-in `/sitemap.xml`, `/robots.txt`, `/api/health`, `/api/validate-receipt`, and `/api/notify` (optional SMTP email alerts via `nodemailer`).

---

## GitHub Upload & Hosting Guide (A to Z)

### 1. Push Project to GitHub
Never commit `.env` files (`.gitignore` already excludes `.env*` while keeping `.env.example`).

```bash
git init
git add .
git commit -m "Initial production release - Shree Vinayak Tour and Travels"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### 2. Install & Build Locally or on Any Node Host
Requires **Node.js v20+** (tested on Node v22).

```bash
npm install
npm run lint
npm run build
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` on your server or configure these variables in your hosting dashboard:

```env
APP_URL="https://your-domain.com"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="Vinayaktour.75@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Shree Vinayak Tour and Travels <Vinayaktour.75@gmail.com>"
ADMIN_NOTIFY_EMAIL="Vinayaktour.75@gmail.com"
```

### 4. Start Production Server
The Express server serves the built `dist/` frontend and backend APIs on port `3000`:

```bash
NODE_ENV=production npm run start
```

Recommended hosting providers for this stack: **Google Cloud Run**, **Render**, **Railway**, or a **VPS (Ubuntu + Nginx + PM2)**.

### 5. Authorize Your Custom Domain in Firebase
After pointing your domain to your hosting provider:
1. Open **Firebase Console** -> **Authentication** -> **Settings** -> **Authorized domains**.
2. Add your live domain (for example, `shreevinayaktours.com`).
3. Sign in at `https://your-domain.com/admin` using your authorized Google Admin account (`mayurtailor994@gmail.com`) — the starter catalog is automatically synced to Firestore on first sign-in.

---

## Note on WordPress & MySQL Hosting

This codebase uses **Node.js + Express + React + Cloud Firestore** (NoSQL), not PHP/MySQL. It cannot be uploaded directly as a WordPress `.zip` theme or plugin into `wp-content/`. If you keep a WordPress website on your primary domain, host this booking platform on a Node.js host (such as Render, Railway, or Cloud Run) and link it from a subdomain such as `book.yourdomain.com`.
