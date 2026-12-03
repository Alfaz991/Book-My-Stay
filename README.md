# Book My Stay — MERN Stack Hotel Booking System

**Book My Stay** is a full-stack Hotel Booking Web Application built using the **MERN stack (MongoDB, Express.js, React, Node.js)** following the **MVC (Model–View–Controller)** architecture. It enables travelers to search, filter, and book verified hotels across India with real-time room inventory updates, JWT authentication, and an Admin Dashboard for managing hotels and reservations.

---

## Features

### Customer Features
- **Home Page**: Hero search bar (city, check-in, check-out, guests), Featured Stays, Popular Destinations, "Why Choose Us", and Guest Testimonials.
- **Search & Multi-Filter Listing**: Filter hotels by city, min/max price, minimum star rating, guest capacity, and amenities (`WiFi`, `Pool`, `AC`, `Parking`, `Breakfast`, `Spa`, `Gym`, `Restaurant`), plus sorting (`Recommended`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).
- **Hotel Details & Live Price Calculator**: Interactive photo gallery, property amenities, room availability badge, and dynamic price calculation (`nights × pricePerNight × rooms`).
- **Authentication**: Secure Sign Up & Sign In with `bcryptjs` password hashing, JWT tokens, show/hide password toggle, and client + server validation.
- **My Bookings Dashboard**: View confirmed and cancelled bookings, and cancel reservations with a confirmation modal that automatically restores room availability.

### Admin Features
- **Role-Based Admin Panel**: Protected by both frontend `AdminRoute` and backend `adminOnly` middleware.
- **Hotel Management**: Add, edit, and delete hotel listings with instant updates.
- **All Bookings View**: Monitor all customer reservations and total confirmed revenue.

---

## Tech Stack

- **Frontend**: React 18 (Vite), React Router DOM v6, Axios, React Context API, Plain CSS, `react-icons`, `react-hot-toast`
- **Backend**: Node.js, Express.js, `express-validator`, `cors`, `dotenv`, `nodemon`
- **Database & ODM**: MongoDB (`mongodb://127.0.0.1:27017/bookmystay`), Mongoose
- **Security & Auth**: `jsonwebtoken` (JWT), `bcryptjs`

---

## Folder Structure

```text
Book-My-Stay/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── assets/             # Global CSS design system
│   │   ├── components/         # Navbar, Footer, HotelCard, ConfirmModal, Route Guards
│   │   ├── context/            # AuthContext (JWT & user state)
│   │   ├── pages/              # Home, Hotels, HotelDetails, Login, Register, MyBookings, AdminDashboard, NotFound
│   │   └── services/           # Axios API client & endpoint helpers
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js + Express backend (MVC)
│   ├── config/db.js            # MongoDB connection
│   ├── controllers/            # authController, hotelController, bookingController
│   ├── middleware/             # authMiddleware, errorMiddleware, validateMiddleware
│   ├── models/                 # User, Hotel, Booking Mongoose models
│   ├── routes/                 # authRoutes, hotelRoutes, bookingRoutes
│   ├── seed/                   # seedData.js & localMongo.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

---

## Setup & Installation Steps

### 1. Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally on `127.0.0.1:27017` (viewable in **MongoDB Compass**)
  - *Note*: If MongoDB Community Server is not installed as a Windows service, this project includes `npm run db:local` inside `server/` to start a persistent local MongoDB instance on `127.0.0.1:27017`.

### 2. Configure Environment Variables
Copy the example `.env` files (or verify your existing `.env` files):

**`server/.env`**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bookmystay
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. Start MongoDB & Seed the Database
If you don't already have MongoDB running as a service, open a terminal and start the local MongoDB server:
```bash
cd server && npm run db:local
```

In a new terminal, seed 14 Indian hotels, the admin account, the demo user, and a sample booking:
```bash
cd server && npm run seed
```
You can now open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017/bookmystay` to inspect the `users`, `hotels`, and `bookings` collections.

### 5. Run the Application
Open two terminals:

**Terminal 1 — Start Backend API (`http://localhost:5000`)**
```bash
cd server && npm run dev
```

**Terminal 2 — Start React Frontend (`http://localhost:5173`)**
```bash
cd client && npm run dev
```

---

## Demo Login Credentials

| Role  | Email                  | Password    |
| ----- | ---------------------- | ----------- |
| Admin | `admin@bookmystay.com` | `Admin@123` |
| User  | `user@bookmystay.com`  | `User@123`  |

---

## API Endpoints

### Health
| Method | Endpoint      | Access | Description              |
| ------ | ------------- | ------ | ------------------------ |
| `GET`  | `/api/health` | Public | Verify API server status |

### Authentication (`/api/auth`)
| Method | Endpoint             | Access  | Description                         |
| ------ | -------------------- | ------- | ----------------------------------- |
| `POST` | `/api/auth/register` | Public  | Register a new customer account     |
| `POST` | `/api/auth/login`    | Public  | Login and receive JWT token         |
| `GET`  | `/api/auth/me`       | Private | Get currently logged-in user profile |

### Hotels (`/api/hotels`)
| Method   | Endpoint          | Access | Description                                                            |
| -------- | ----------------- | ------ | ---------------------------------------------------------------------- |
| `GET`    | `/api/hotels`     | Public | List hotels (`city`, `minPrice`, `maxPrice`, `rating`, `amenities`, `guests`, `featured`, `sort`) |
| `GET`    | `/api/hotels/:id` | Public | Get single hotel details by ID                                         |
| `POST`   | `/api/hotels`     | Admin  | Add a new hotel                                                        |
| `PUT`    | `/api/hotels/:id` | Admin  | Update an existing hotel                                               |
| `DELETE` | `/api/hotels/:id` | Admin  | Delete a hotel                                                         |

### Bookings (`/api/bookings`)
| Method | Endpoint                   | Access  | Description                                                       |
| ------ | -------------------------- | ------- | ----------------------------------------------------------------- |
| `POST` | `/api/bookings`            | Private | Create a booking (validates dates, capacity, availability, price) |
| `GET`  | `/api/bookings/my`         | Private | Get logged-in user's bookings                                     |
| `PUT`  | `/api/bookings/:id/cancel` | Private | Cancel a booking and restore room availability                    |
| `GET`  | `/api/bookings`            | Admin   | View all bookings across all users                                |

---

## Project Flow (Viva Explanation Guide)

1. **Client Request**: The user interacts with the React UI (`client/src/pages/`). API calls pass through `client/src/services/api.js` (Axios), which attaches the stored JWT token (`Authorization: Bearer <token>`) automatically.
2. **Routing & Middleware**: Express routes (`server/routes/`) forward requests through validation (`validateMiddleware.js`), authentication (`protect`), and role authorization (`adminOnly`) before reaching the controller.
3. **Controllers & Business Logic**: Controllers (`server/controllers/`) enforce rules such as preventing past/inverted booking dates, checking guest capacity, atomically decrementing `availableRooms` to avoid overbooking, and computing `totalPrice = nights × pricePerNight × rooms` on the server.
4. **MongoDB & Mongoose Models**: Mongoose schemas (`server/models/`) persist data in MongoDB (`bookmystay`), hash passwords via `bcryptjs` pre-save hooks, and strip sensitive fields before returning JSON.
5. **Centralized Error Handling**: Any validation, cast, duplicate-key (`11000`), or authorization error flows to `errorMiddleware.js`, returning consistent HTTP status codes and clean error messages displayed via `react-hot-toast`.
