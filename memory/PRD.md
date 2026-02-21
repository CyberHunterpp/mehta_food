# Mehta Food Hub - Full-Stack Food Ordering System PRD

## Original Problem Statement
Extended the Mehta Food Hub landing page into a complete full-stack food ordering system with menu, cart, checkout, backend API, and MongoDB database for permanent order storage.

## Restaurant Details
- **Name:** Mehta Food Hub
- **Tagline:** Food for Life
- **Location:** Mehta Niwas, Near H.P. University, Summer Hill, Shimla
- **Phone:** 98161 36039
- **Timings:** 9:00 AM – 10:30 PM
- **Min Order:** ₹500
- **Free Delivery:** Available

## User Personas
1. **Customers** - Students, families, tourists ordering food
2. **Admin** - Restaurant staff managing orders and menu

## Core Requirements

### Phase 1 - Landing Page (DONE)
- [x] Hero section with parallax, CTAs
- [x] About, Categories, Popular Dishes sections
- [x] Why Choose Us, Contact, Footer
- [x] Responsive design with mobile CTA

### Phase 2 - Full-Stack Ordering (DONE - Feb 21, 2026)
- [x] Menu Page with category filters (42 items)
- [x] Cart System with Zustand state management
- [x] Cart drawer with quantity controls
- [x] Minimum order ₹500 enforcement
- [x] Checkout page with form validation
- [x] Order creation stored in MongoDB
- [x] Order success page with order ID
- [x] Admin login with JWT authentication
- [x] Admin dashboard with orders management
- [x] Order status updates (Pending → Delivered)
- [x] Menu management (Add/Edit/Delete items)

## Tech Stack
- **Frontend:** React, Tailwind CSS, Framer Motion, Zustand, Axios
- **Backend:** FastAPI (Python), JWT Auth, bcrypt
- **Database:** MongoDB
- **State:** Zustand with persist (cart, auth)

## Database Models

### Menu Items
```json
{
  "id": "uuid",
  "name": "Butter Chicken",
  "description": "Creamy curry",
  "price": 260,
  "category": "Indian",
  "isVeg": false,
  "imageUrl": "https://...",
  "available": true,
  "createdAt": "ISO date"
}
```

### Orders
```json
{
  "orderId": "MFH20260221XXXXXX",
  "customerName": "John",
  "phone": "9876543210",
  "address": "...",
  "items": [{ "itemId", "name", "price", "quantity" }],
  "totalAmount": 680,
  "paymentMethod": "cash",
  "status": "Pending",
  "createdAt": "ISO date"
}
```

## API Endpoints
- GET /api/menu - List menu items (with category filter)
- POST /api/menu - Add menu item (admin)
- PUT /api/menu/:id - Update menu item (admin)
- DELETE /api/menu/:id - Delete menu item (admin)
- POST /api/orders - Create order
- GET /api/orders - List orders (admin)
- PUT /api/orders/:id - Update order status (admin)
- POST /api/auth/login - Admin login

## Admin Credentials
- Email: admin@mehtafoodhub.com
- Password: admin123

## Pages/Routes
- / - Landing page
- /menu - Menu with categories
- /checkout - Order form
- /order-success/:orderId - Confirmation
- /admin - Admin login
- /admin/dashboard - Orders & menu management

## Prioritized Backlog

### P1 (High Priority)
- [ ] WhatsApp order integration
- [ ] Payment gateway (Razorpay/Stripe)
- [ ] Order tracking with real-time updates

### P2 (Medium Priority)
- [ ] Customer accounts & order history
- [ ] Promo codes / discounts
- [ ] Delivery time estimates

### P3 (Nice to Have)
- [ ] Push notifications
- [ ] Reviews & ratings
- [ ] Multi-language support

## Next Tasks
1. Integrate WhatsApp for order notifications
2. Add Razorpay payment gateway
3. Implement real-time order tracking
