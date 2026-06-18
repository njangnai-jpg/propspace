## Student Information

- **Name:** NAI FAITH NJANG
- **Matricule:** LMUI2646929
- **Department:** Software Engineering
- **Course:** Programming in JavaScript
- **Project:** PropSpace Property Listing App

---

A full-stack web application where users can list, view, update, and delete properties for rent or sale, with user authentication and a personal dashboard.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose ODM) |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| HTTP Client | Axios with global interceptors |
| Validation | express-validator (server) + custom hooks (client) |

---

## Project Structure

```
propspace/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/               # Business logic layer
│   │   ├── authController.js      # Register, login, getMe
│   │   ├── userController.js      # Profile read/write, password update
│   │   └── propertyController.js  # Full CRUD + ownership enforcement
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT verification (protect)
│   ├── models/
│   │   ├── User.js                # Schema with hashed password pre-save hook
│   │   └── Property.js            # Schema with ObjectId ref to User
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── propertyRoutes.js      # RESTful: GET/POST/PUT/DELETE
│   ├── server.js                  # Express app entry point
│   └── .env.example
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── api/
        │   └── axiosInstance.js   # Global JWT interceptor
        ├── context/
        │   └── AuthContext.js     # Global auth state (Context API)
        ├── hooks/
        │   └── useProperties.js   # Lifecycle init + memory cleanup
        ├── components/            # Reusable UI blocks
        │   ├── Navbar.js
        │   ├── PropertyCard.js
        │   ├── FilterSidebar.js
        │   ├── InputField.js      # Reusable controlled input
        │   └── ProtectedRoute.js  # Route guard component
        ├── pages/
        │   ├── HomePage.js        # Public feed with filters
        │   ├── PropertyDetailPage.js
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js   # Private "My Listings"
        │   ├── PropertyFormPage.js # Create & Edit form
        │   └── ProfilePage.js     # Account management
        ├── App.js                 # Router + all routes
        ├── index.js
        └── styles.css
```

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/propspace.git
cd propspace
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
# Open .env and fill in MONGO_URI and JWT_SECRET
npm run dev    # http://localhost:5000
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm start      # http://localhost:3000
```

---

## API Reference

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account (hashed password) |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET | /api/auth/me | Private | Get current user |

### Users
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/users/profile | Private | Read profile |
| PUT | /api/users/profile | Private | Update name, phone, avatar |
| PUT | /api/users/password | Private | Change password (old pass required) |

### Properties
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/properties | Public | Browse all (filter by city, price, type) |
| GET | /api/properties/:id | Public | Single listing |
| GET | /api/properties/my | Private | Only the requesting user's listings |
| POST | /api/properties | Private | Create listing |
| PUT | /api/properties/:id | Private + Owner | Update listing (403 if not owner) |
| DELETE | /api/properties/:id | Private + Owner | Delete listing (403 if not owner) |

---

## Requirement Coverage

| Lecturer Requirement | Implementation |
|---|---|
| Registration with hashed password | bcryptjs salt (12 rounds) in User pre-save hook |
| JWT authentication state | jsonwebtoken, stored in localStorage, auto-attached via Axios interceptor |
| Protected access without valid token | `protect` middleware on all private routes |
| Profile name / phone / avatar update | PUT /api/users/profile |
| Password update (verify old first) | PUT /api/users/password with matchPassword() |
| Create listing (title, desc, price, city, country, type, images) | POST /api/properties |
| Public feed (no login required) | GET /api/properties — open route |
| Filter by city and price range | Query params: city, minPrice, maxPrice |
| Private "My Listings" | GET /api/properties/my — owner filter in DB |
| Update listing (authors only) | PUT /api/properties/:id with 403 Forbidden for non-owners |
| Delete listing | DELETE /api/properties/:id with ownership check |
| Routes → Controllers → Models layers | Separated into /routes, /controllers, /models |
| Global HTTP interceptor | Axios request interceptor in axiosInstance.js |
| Lifecycle init (run once on mount) | useEffect with empty/stable dep array in all hooks |
| Memory cleanup on unmount | `cancelled` flag teardown in all useEffect hooks |
| Component modularity | PropertyCard, FilterSidebar, InputField, ProtectedRoute, Navbar |
| Loading / Empty / Error states | All three handled in HomePage, DashboardPage, and all async pages |
| Form validation (client side) | Inline validation in LoginPage, RegisterPage, PropertyFormPage, ProfilePage |
| Payload sanitation (server side) | express-validator on all POST/PUT routes |
| Route guards / redirect to login | ProtectedRoute component wraps all /dashboard routes |
| HTTP status codes | 200, 201, 400, 401, 403, 404 used precisely |
| Schema with user reference | Property.owner = ObjectId ref to User |
| RESTful API compliance | GET/POST/PUT/DELETE with semantic URLs |
