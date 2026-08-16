# 🌌 Orbit — Enterprise E-Commerce & Full-Stack Platform

> **Modern Full-Stack MERN Application** featuring Cursor & Page Pagination, File Vault with Strict Constraints, Real-Time Task Management, Bulk Excel Import Engine, Razorpay Online Payments, 5-Stage Live Order Tracking, and Aurora / Ambient Theme Switcher.

---

## 🚀 Key Modules & Assignment Criteria Met

### 1. 🛍️ Products & Multi-Style Pagination
- **Cursor-Based Pagination**: High-performance scrolling using timestamp-based cursor pointers.
- **Offset & Page-Based Pagination**: Classic page number navigation with customizable items-per-page (`limit=6`, `12`, `24`).
- **Real-Time Filtering**: Dynamic category filters, search bar, and price/stock analytics.
- **Hero Photography Slider**: Snappy 3-second full-bleed carousel with glassmorphism overlays.

### 2. 📁 Secure File Vault & User Storage
- **Folder Structures**: User-isolated directory hierarchy (`/documents`, `/images`, `/archives`, `/invoices`).
- **File Validation & Restrictions**: Strict MIME-type checking (PDF, DOCX, XLSX, PNG, JPG, ZIP) and 10MB per-file limits.
- **Batch Upload**: Multi-file drag-and-drop uploader with live upload progress.
- **Preview & Direct Download**: In-browser document viewer and secure download tokens.

### 3. 💳 Checkout & Razorpay Payment Integration
- **2-Column Cart & Checkout**: Live quantity adjustments, item removal, and auto-computed 5% GST tax.
- **Delivery Address Validation**: Verified zone address validation (Recipient Name, Contact, Address Line, City, State, PIN).
- **Official Razorpay Checkout**: Integrated with Razorpay SDK (`checkout.js`) supporting UPI, Credit/Debit Cards, NetBanking, and HMAC-SHA256 signature verification.
- **Sandbox Fallback**: Built-in fallback payment simulator with instant test settlement.

### 4. 📦 Live 5-Stage Order Tracking & Admin Dashboard
- **Customer Order History (`/orders`)**: Visual order cards with items, totals, payment statuses, and date logs.
- **Shipment Tracker (`/orders/:id`)**: Real-time 5-stage progress: `Order Placed` ➔ `Processing` ➔ `Shipped` ➔ `Out for Delivery` ➔ `Delivered`, with printable official invoices.
- **Admin Dashboard (`/admin`)**:
  - Catalog inventory valuation & low-stock alerts.
  - **Orders Management Tab**: Real-time customer order inspector, revenue analytics, and live order status updater for **Ayush Gupta (Admin)**.
  - **Bulk Excel/CSV Import Engine**: Import hundreds of products with template generation.

### 5. ✅ Tasks Management & Wishlist (Full CRUD)
- **Task Board**: Task status filters (`Pending`, `In Progress`, `Completed`), priority badges (`Low`, `Medium`, `High`), inline creation, editing, and deletion.
- **Wishlist**: Quick 1-click heart toggle and instant transfer to Cart.

### 6. 🎨 Dual Theme Engine
- **Aurora Light Mode**: Soft blush/peach palette (`#fcf8f9`), light slate capsule containers (`#f1f5f9`), delicate rose pills (`#fecdd3`), and harmonious single-tone Add to Cart buttons.
- **Ambient Dark Mode**: Deep obsidian dark mode (`#0b0d14`) with glassmorphism cards and glow borders.

---

## 👥 Seeded Demo Accounts

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Administrator** | Ayush Gupta | `ayush@example.com` / `alice@example.com` | `password123` |
| **Customer** | Sarthak Jain | `sarthak@example.com` / `bob@example.com` | `password123` |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS / Scoped CSS, Lucide Icons, React Hot Toast, Axios, React Router v6.
- **Backend**: Node.js, Express.js (v5), MongoDB, Mongoose, Multer, XLSX, Razorpay SDK, Crypto, JSONWebToken, BcryptJS, Express-Rate-Limit.
- **Reverse Proxy**: Nginx configuration template (`nginx.conf`).

---

## 📦 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally on `mongodb://127.0.0.1:27017`

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Optional: Seed sample users and products
node seeder.js -i
# Start Backend
node server.js
```
*Backend runs on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 📄 License
MIT License. Built for the Advanced Web Application & Cloud DevOps Assignment.
