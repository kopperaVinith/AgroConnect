# AgroConnect — Direct-to-Buyer Farmer Produce & Harvest Marketplace

AgroConnect is a full-stack **MERN** (**MongoDB, Express.js, React.js, Node.js**) web application designed to help local farmers manage their crop harvests and sell produce directly to buyers without middlemen.

---

## Problem Statement

Smallholder and regional farmers often face two practical challenges:
1. **Fragmented inventory tracking** — keeping track of harvest dates, available stock, low-stock alerts, and pricing across multiple crops.
2. **Middleman dependency & opaque demand** — buyers struggle to discover verified, freshly harvested local produce with live availability, while farmers lack a simple workflow to receive and fulfill direct orders.

AgroConnect solves this by providing a **Farmer Studio** for harvest inventory and order fulfillment alongside a searchable **Marketplace** for buyers.

---

## Features & Functionality

### Role-Based Authentication (JWT + bcrypt)
- Register and log in as either a **Farmer** or a **Buyer**.
- Passwords hashed with `bcryptjs`; stateless session authentication via JSON Web Tokens (`jsonwebtoken`).
- Quick-fill demo credentials on the Sign In page for fast evaluation.

### Farmer Studio (Farmer Role)
- **Live KPIs**: Active listings count, total stock value (₹), pending orders, and delivered revenue.
- **Harvest CRUD**: Publish new produce listings (crop name, category, quantity, unit, price per unit, harvest date, location, organic certification, grading notes), edit existing lots, and delete listings (protected against deletion if active orders exist).
- **Automatic Stock Status**: Listings automatically transition between `available`, `low_stock` (≤ 10 units), and `sold_out` (0 units).
- **Order Fulfillment**: Progress incoming buyer orders through `Pending → Confirmed → Dispatched → Delivered`, or cancel orders.

### Marketplace & Direct Ordering (Buyer Role & Guests)
- Search by crop name, farm location, or description.
- Filter by category (`Vegetables`, `Fruits`, `Grains`, `Pulses`, `Spices`, `Dairy`), **Organic Only**, and **In Stock**, and sort by newest, price, or stock.
- **Atomic Stock Reservation**: Placing an order atomically decrements produce stock on the server to prevent overselling and computes `totalPrice` server-side.
- **Order Tracking & Cancellation**: Buyers can view order status updates and cancel `Pending` orders (which automatically restores stock to the farmer's listing).

---

## Technologies Used

- **Frontend**: React 18, Vite 5, Lucide React icons, custom responsive CSS
- **Backend**: Node.js, Express.js, `express-validator`, `bcryptjs`, `jsonwebtoken`, `morgan`, `cors`
- **Database**: MongoDB with Mongoose ODM (`mongodb-memory-server` supported for zero-setup testing/demos)
- **Testing**: Node.js built-in test runner (`node --test`) + `supertest`

---

## Application Architecture

```text
agroconnect-mern/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/client.js       # Centralized fetch wrapper with JWT header
│   │   ├── context/            # AuthContext (session persistence)
│   │   ├── components/         # Navbar, ProduceCard, ProduceFormModal, OrderModal, Toast
│   │   ├── pages/              # MarketplacePage, FarmerDashboardPage, BuyerOrdersPage, AuthPage
│   │   ├── App.jsx             # Top-level view routing & toast notifications
│   │   └── styles.css          # Responsive agricultural design system
│   └── vite.config.js          # Dev proxy (/api -> http://localhost:5000)
├── server/                     # Express + MongoDB backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB & optional in-memory DB connection
│   │   ├── models/             # User, Produce, Order Mongoose schemas
│   │   ├── middleware/         # auth.js, validate.js, errorHandler.js, AppError.js
│   │   ├── controllers/        # authController, produceController, orderController
│   │   ├── routes/             # authRoutes, produceRoutes, orderRoutes
│   │   ├── seed/seedData.js    # Sample farmers, buyer, produce, and order
│   │   ├── app.js              # Express app setup (exported for testing)
│   │   └── server.js           # HTTP server entrypoint
│   └── tests/api.test.js       # End-to-end API & DB integration tests
└── package.json                # Root helper scripts
```

### Core API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register farmer or buyer account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user profile |
| `GET` | `/api/produce` | Public | List/search/filter/sort produce |
| `GET` | `/api/produce/:id` | Public | Get single produce details |
| `GET` | `/api/produce/farmer/summary` | Farmer | Farmer inventory + revenue KPIs |
| `POST` | `/api/produce` | Farmer | Create new harvest listing |
| `PUT` | `/api/produce/:id` | Farmer (Owner) | Update own produce listing |
| `DELETE` | `/api/produce/:id` | Farmer (Owner) | Delete listing (if no active orders) |
| `GET` | `/api/orders` | Authenticated | List farmer's or buyer's orders |
| `POST` | `/api/orders` | Buyer | Place order & decrement stock atomically |
| `PATCH` | `/api/orders/:id/status` | Farmer / Buyer | Progress status or cancel & restore stock |

---

## Setup & Installation

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local `mongod` instance or MongoDB Atlas connection string). *Optional*: you can set `USE_MEMORY_DB=true` in `server/.env` to run with an in-memory MongoDB instance without installing MongoDB locally.

### 1. Clone and Install Dependencies
```bash
git clone <your-github-repo-url>
cd agroconnect-mern
npm run install:all
```

### 2. Configure Environment Variables
Create `server/.env` from the example file:
```bash
cp server/.env.example server/.env
```
Update `MONGO_URI` and `JWT_SECRET` in `server/.env` as needed.

### 3. Seed Sample Data (Optional, for persistent MongoDB)
```bash
npm run seed
```
Seeded demo credentials:
- **Farmer**: `ramesh@farm.test` / `password123`
- **Farmer**: `lakshmi@farm.test` / `password123`
- **Buyer**: `anita@buyer.test` / `password123`

---

## Running the Application

Start the backend API and React frontend in two terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Vite App (http://localhost:5173)
npm run dev:client
```

### Running Automated Tests
```bash
npm run test:server
```
The integration suite (`server/tests/api.test.js`) spins up an isolated in-memory MongoDB instance and verifies:
- Health check & user registration/duplicate email handling
- Role-based authorization (`403` enforcement for cross-role actions)
- Produce CRUD, filtering, and invalid ObjectId (`400`) handling
- Atomic order placement, stock decrement, over-order prevention, and stock restoration on cancellation

---

## Screenshots & Demonstration

> Add screenshots or a short screen recording of the running application here before final submission:
> - Marketplace view with category filters and organic badges
> - Farmer Studio dashboard with KPIs and Add Harvest modal
> - Buyer Order tracking & status progression

---

## Known Limitations

1. **Image Uploads**: Produce listings currently use structured metadata and category badges rather than binary image uploads (which would require cloud object storage such as S3/Cloudinary in production).
2. **Payment Processing**: Orders represent direct farm-to-buyer purchase commitments with cash-on-delivery / offline settlement; no payment gateway (e.g., Razorpay/Stripe) is integrated.
3. **Single-Item Orders**: Each order targets a single produce listing rather than a multi-farm shopping cart.

---

## AI Development Experience (Code0)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used as an AI coding assistant across planning, implementation, debugging, and testing:

1. **Application Architecture & Schema Design**:
   - *How Code0 helped*: Assisted in structuring the Express MVC-style separation (`models/`, `controllers/`, `routes/`, `middleware/`) and designing the `Produce` and `Order` Mongoose schemas with snapshot fields (`cropNameSnapshot`, `unitSnapshot`).
   - *Independently verified*: Reviewed Mongoose validation rules, added explicit `min`/`max` bounds, and verified that `pre('save')` hooks correctly recompute `status` (`available`, `low_stock`, `sold_out`) on stock changes.
   - *Outcome*: Clean, maintainable backend structure with consistent JSON error formatting.

2. **Atomic Stock Decrement & Order Cancellation Logic**:
   - *How Code0 helped*: Suggested using `Produce.findOneAndUpdate` with a `{ quantity: { $gte: orderQty } }` filter to prevent race conditions when two buyers order the last units simultaneously.
   - *Independently verified*: Tested over-ordering and cancellation edge cases in `server/tests/api.test.js` to confirm stock is never negative and cancelled orders accurately restore inventory.
   - *Outcome*: Concurrency-safe order creation and reliable stock restoration.

3. **React Frontend Components & State Flow**:
   - *How Code0 helped*: Accelerated building `ProduceFormModal.jsx`, `OrderModal.jsx`, and `MarketplacePage.jsx` with debounced search and filter state.
   - *Independently verified*: Checked form validation, role-based navigation guards, and ran `vite build` to confirm zero bundling or JSX issues.
   - *Outcome*: Responsive, easy-to-use UI for both farmers and buyers.

4. **Integration Test Suite & Error Handling**:
   - *How Code0 helped*: Helped scaffold `supertest` assertions for auth, role checks, and Mongoose `CastError` / duplicate key handling.
   - *Independently verified*: Executed `npm test` against `mongodb-memory-server` and verified all 6 integration test cases pass without skipped assertions.
   - *Outcome*: Verified end-to-end API behavior and database integrity.
