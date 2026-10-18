# 🌍 TripWise — Smart Travel Planner

A full-stack travel planning application that helps users explore destinations, view useful details, and create a personal itinerary.

**Track:** Full-Stack Development

---

## 🛠️ Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite |
| Styling | Vanilla CSS (Custom Design System) |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| External APIs | OpenTripMap (destinations), Open-Meteo (weather) |

---

## ✨ Features

- **Destination Discovery** — Search and explore thousands of destinations worldwide via OpenTripMap API
- **Search, Filter & Sort** — Search by city name, filter by category (historic, nature, cultural, etc.), sort by rating/name/distance
- **Destination Details** — Detailed view with description, categories, location, weather forecast, and Wikipedia links
- **Itinerary Management** — Add/remove destinations to a personal trip planner, persisted in MongoDB
- **Weather Integration** — 5-day weather forecast for each destination via Open-Meteo API
- **Responsive Design** — Fully responsive on desktop, tablet, and mobile
- **Error Handling** — Loading states, empty states, error states with retry, and toast notifications
- **Offline-Ready Backend** — Graceful fallback to curated dataset & in-memory store when API keys or MongoDB are unavailable

---

## 📡 API Details

### External APIs Used

| API | Purpose | Auth |
|---|---|---|
| [OpenTripMap](https://opentripmap.io) | Destination/place discovery and details | Free API key required |
| [Open-Meteo](https://open-meteo.com) | Weather forecasts | No API key needed |

### Backend API Endpoints & Examples

#### 1. Search Destinations
- **Endpoint:** `GET /api/destinations`
- **Query Parameters:**
  - `q`: Search keyword or city name (e.g. `Paris`, `Chennai`, `Tokyo`)
  - `kinds`: Optional category filter (e.g. `historic`, `natural`, `cultural`, `architecture`, `religion`, `amusements`, `foods`, `shops`)
  - `sort`: `rate` (default), `name`, or `distance`
  - `limit`: Number of results (default: `20`)
  - `offset`: Pagination offset (default: `0`)

**Example Request:**
```http
GET /api/destinations?q=Paris&kinds=historic&sort=rate&limit=2
```

**Example Response (200 OK):**
```json
{
  "success": true,
  "total": 6,
  "offset": 0,
  "limit": 2,
  "data": [
    {
      "xid": "paris_eiffel_tower",
      "name": "Eiffel Tower",
      "kinds": "historic,architecture,cultural,monuments",
      "rate": 7,
      "dist": 1200,
      "point": {
        "lat": 48.8584,
        "lon": 2.2945
      },
      "preview": {
        "source": "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=600&q=80"
      },
      "wikipedia_extracts": {
        "text": "The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris..."
      },
      "address": {
        "city": "Paris",
        "country": "France",
        "road": "Champ de Mars",
        "postcode": "75007"
      },
      "url": "https://en.wikipedia.org/wiki/Eiffel_Tower"
    }
  ]
}
```

#### 2. Get Destination Details
- **Endpoint:** `GET /api/destinations/:xid`

**Example Request:**
```http
GET /api/destinations/paris_louvre_museum
```

**Example Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "xid": "paris_louvre_museum",
    "name": "Louvre Museum",
    "kinds": "cultural,museums,historic,architecture",
    "rate": 7,
    "point": {
      "lat": 48.8606,
      "lon": 2.3376
    },
    "preview": {
      "source": "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80"
    },
    "wikipedia_extracts": {
      "text": "The Louvre is the world's most-visited museum..."
    },
    "address": {
      "city": "Paris",
      "country": "France",
      "road": "Rue de Rivoli",
      "postcode": "75001"
    },
    "url": "https://en.wikipedia.org/wiki/Louvre"
  }
}
```

#### 3. Get Itinerary Items
- **Endpoint:** `GET /api/itinerary`

**Example Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "671239840294829384",
      "xid": "paris_eiffel_tower",
      "name": "Eiffel Tower",
      "kinds": "historic,architecture,cultural",
      "point": {
        "lat": 48.8584,
        "lon": 2.2945
      },
      "image": "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f",
      "description": "The Eiffel Tower is a wrought-iron lattice tower...",
      "city": "Paris",
      "country": "France",
      "rate": 7,
      "notes": "Go at 7 PM for the light show!",
      "addedAt": "2026-10-18T12:00:00.000Z"
    }
  ]
}
```

#### 4. Add Destination to Itinerary
- **Endpoint:** `POST /api/itinerary`
- **Headers:** `Content-Type: application/json`

**Example Request Body:**
```json
{
  "xid": "paris_eiffel_tower",
  "name": "Eiffel Tower",
  "kinds": "historic,architecture",
  "point": {
    "lat": 48.8584,
    "lon": 2.2945
  },
  "image": "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f",
  "description": "Iconic landmark in Paris",
  "city": "Paris",
  "country": "France",
  "rate": 7,
  "notes": "Book summit elevator tickets in advance"
}
```

**Example Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "_id": "671239840294829384",
    "xid": "paris_eiffel_tower",
    "name": "Eiffel Tower",
    "point": { "lat": 48.8584, "lon": 2.2945 },
    "city": "Paris",
    "notes": "Book summit elevator tickets in advance",
    "addedAt": "2026-10-18T12:00:00.000Z"
  }
}
```

#### 5. Update Itinerary Item Notes
- **Endpoint:** `PATCH /api/itinerary/:xid`
- **Headers:** `Content-Type: application/json`

**Example Request Body:**
```json
{
  "notes": "Arrive 30 minutes early for security check"
}
```

**Example Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "xid": "paris_eiffel_tower",
    "name": "Eiffel Tower",
    "notes": "Arrive 30 minutes early for security check"
  }
}
```

#### 6. Remove Destination from Itinerary
- **Endpoint:** `DELETE /api/itinerary/:xid`

**Example Response (200 OK):**
```json
{
  "success": true,
  "message": "Removed from itinerary",
  "data": {
    "xid": "paris_eiffel_tower",
    "name": "Eiffel Tower"
  }
}
```

#### 7. Weather Forecast
- **Endpoint:** `GET /api/weather?lat=48.8584&lon=2.2945`

**Example Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "current_weather": {
      "temperature": 18.2,
      "windspeed": 12.4,
      "weathercode": 1
    },
    "daily": {
      "time": ["2026-10-18", "2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22"],
      "temperature_2m_max": [19.5, 20.1, 18.0, 17.4, 16.8],
      "temperature_2m_min": [11.2, 12.0, 10.5, 9.8, 9.1],
      "weathercode": [1, 2, 61, 3, 0]
    }
  }
}
```

---

## 🚀 Setup & Run Instructions

### Prerequisites

- Node.js v18+ and npm
- MongoDB Atlas account (free tier) — *optional, app works with in-memory fallback*
- OpenTripMap API key (free) — *optional, app works with curated dataset*

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd full_stack
```

### 2. Set Up MongoDB Atlas (Free) — Optional

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and sign up/sign in
2. Create a free **M0** cluster
3. Under **Database Access**, create a database user with a password
4. Under **Network Access**, add `0.0.0.0/0` (allow from anywhere) for development
5. Click **Connect** → **Drivers** → Copy the connection string
6. Replace `<password>` in the connection string with your actual password

### 3. Get OpenTripMap API Key (Free) — Optional

1. Go to [https://opentripmap.io](https://opentripmap.io)
2. Sign up for a free account
3. Your API key will be shown in the dashboard

### 4. Configure Environment Variables

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/tripwise?retryWrites=true&w=majority
OPENTRIPMAP_API_KEY=your_api_key_here
```

> **Note:** The app works without configuring these — the backend falls back to a curated destination dataset and in-memory itinerary store.

### 5. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 6. Run the Application

**Backend** (in one terminal):
```bash
cd server
npm run dev
```

**Frontend** (in another terminal):
```bash
cd client
npm run dev
```

The app will be available at `http://localhost:5173`

> **Dev Proxy:** The Vite dev server proxies all `/api` requests to `http://localhost:5000`, so no CORS configuration is needed during development.

---

## 📁 Project Structure

```
full_stack/
├── client/                    # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── DestinationCard.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── WeatherWidget.jsx
│   │   │   ├── StateComponents.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/             # Page components
│   │   │   ├── ExplorePage.jsx
│   │   │   ├── DetailsPage.jsx
│   │   │   └── ItineraryPage.jsx
│   │   ├── services/
│   │   │   └── api.js         # API service layer
│   │   ├── index.css          # Design system + all styles
│   │   ├── App.jsx            # Root component + routing
│   │   └── main.jsx           # Entry point
│   ├── index.html
│   └── vite.config.js
├── server/                    # Backend (Express.js)
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── data/
│   │   └── mockDestinations.js # Curated fallback dataset
│   ├── models/
│   │   └── ItineraryItem.js   # Mongoose schema
│   ├── routes/
│   │   ├── destinations.js    # Destination proxy routes
│   │   ├── itinerary.js       # Itinerary CRUD routes
│   │   └── weather.js         # Weather proxy route
│   ├── middleware/
│   │   └── errorHandler.js    # Centralized error handler
│   ├── server.js              # Express server entry point
│   ├── .env.example           # Environment variables template
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🗄️ Database Configuration

- **Database:** MongoDB Atlas (Free M0 Tier)
- **Database Name:** `tripwise`
- **Collection:** `itineraryitems`

### Schema

| Field | Type | Required | Description |
|---|---|---|---|
| `xid` | String | Yes | OpenTripMap place ID (unique) |
| `name` | String | Yes | Place name |
| `kinds` | String | No | Comma-separated categories |
| `point.lat` | Number | Yes | Latitude |
| `point.lon` | Number | Yes | Longitude |
| `image` | String | No | Image URL |
| `description` | String | No | Place description |
| `city` | String | No | City name |
| `country` | String | No | Country name |
| `rate` | Number | No | Rating (0-7) |
| `notes` | String | No | User notes |
| `addedAt` | Date | Auto | Timestamp |

---

Built for the AWS Student Builder Group, VIT Chennai — Web Development Recruitment Task.
