# ShopVerse — Full-Stack E-Commerce Application

A complete full-stack e-commerce app built with **React**, **Node.js/Express**, and **MongoDB**.

---

## 📁 Project Structure

```
ecommerce/
├── backend/          # Node.js + Express API
│   ├── config/       # DB connection & seed data
│   ├── middleware/   # Auth (JWT) middleware
│   ├── models/       # Mongoose models
│   ├── routes/       # API route handlers
│   ├── server.js     # Entry point
│   └── .env.example
└── frontend/         # React SPA
    ├── public/
    └── src/
        ├── components/  # Navbar, Footer, ProductCard
        ├── context/     # Auth & Cart context
        ├── pages/       # All page components
        │   └── admin/   # Admin-only pages
        └── utils/       # Axios API helpers
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

---

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env — set your MONGODB_URI and JWT_SECRET
npm install
npm run seed      # Seeds demo users & 10 products
npm run dev       # Starts on http://localhost:5000
```

**Demo Credentials (after seeding):**
| Role  | Email                | Password  |
|-------|----------------------|-----------|
| Admin | admin@shop.com       | admin123  |
| User  | john@example.com     | user123   |

---

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Edit .env — set REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start         # Starts on http://localhost:3000
```

---

## ✨ Features

### User Features
- 🛍️ Browse & search product catalog with filters
- 🛒 Add to cart, update quantities, remove items
- 💳 Checkout with shipping address & payment method
- 📦 Order tracking with status history & progress bar
- 👤 User profile with address & password management
- ⭐ Product reviews & ratings

### Admin Features
- 📊 Dashboard with revenue, order & user stats
- 🛍️ Full product CRUD (create, edit, delete)
- 📦 Order management with status updates & tracking numbers
- 👥 User management with role & activation controls

### Technical Features
- 🔐 JWT-based authentication with role-based access control
- 🗄️ MongoDB with Mongoose ODM
- 📱 Fully responsive dark-themed UI
- 🔄 Cart persisted per user in the database
- 📄 RESTful API with validation

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/auth/me | Get profile | User |
| GET | /api/products | List products | Public |
| GET | /api/products/:id | Get product | Public |
| POST | /api/products | Create product | Admin |
| PUT | /api/products/:id | Update product | Admin |
| DELETE | /api/products/:id | Delete product | Admin |
| GET | /api/cart | Get cart | User |
| POST | /api/cart/add | Add to cart | User |
| PUT | /api/cart/update | Update qty | User |
| DELETE | /api/cart/remove/:id | Remove item | User |
| POST | /api/orders | Place order | User |
| GET | /api/orders/my | My orders | User |
| GET | /api/orders/admin | All orders | Admin |
| PUT | /api/orders/:id/status | Update status | Admin |
| GET | /api/users | All users | Admin |

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs  
**Frontend:** React 18, React Router v6, Axios, React Toastify  
**Styling:** Custom CSS with CSS variables (dark theme)
