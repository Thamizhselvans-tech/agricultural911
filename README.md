# Smart Agro Manager 🌾

A production-level Android mobile app for agricultural management built with **React Native CLI** + **Node.js/Express/MongoDB** backend.

---

## ✅ What's Included

| Feature | Status |
|---|---|
| Dashboard — survey lookup + weather | ✅ |
| OpenStreetMap via Leaflet (WebView) | ✅ |
| Workers management + attendance | ✅ |
| Crop Planner — auto 90-day schedule | ✅ |
| Expenses — profit/loss tracking | ✅ |
| React Native Reanimated animations | ✅ |
| MongoDB Atlas connected | ✅ |
| WeatherAPI integrated | ✅ |

---

## 🚀 Setup Instructions

### 1. Backend

```bash
cd backend
# Copy env and add your MongoDB password
cp .env.example .env

# Install dependencies
npm install

# Seed sample land records (SRV-001, SRV-002, SRV-003)
node seed.js

# Start the API server (port 5000)
npm start
```

Server runs at: `http://localhost:5000`

---

### 2. Frontend (React Native)

> Requires: Android Studio, JDK 17, Android SDK, a running emulator or device

```bash
cd SmartAgroApp

# Install dependencies
npm install --legacy-peer-deps

# Start Metro bundler (in separate terminal)
npx react-native start

# Run on Android (in another terminal)
npx react-native run-android
```

---

## 🧪 Test Data

After running `node seed.js`, use these survey numbers on the Dashboard:

| Survey No | Owner | Location |
|---|---|---|
| `SRV-001` | Rajan Patel | Surat, Gujarat (21.17°N, 72.83°E) |
| `SRV-002` | Murugan Selvam | Coimbatore, Tamil Nadu |
| `SRV-003` | Suresh Reddy | Hyderabad, Telangana |

---

## 🌐 API Endpoints

### Land
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/land` | All land records |
| GET | `/api/land/survey/:surveyNumber` | Get by survey number |
| POST | `/api/land` | Create new land record |
| PUT | `/api/land/:id` | Update land |
| DELETE | `/api/land/:id` | Delete land |

### Workers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/workers` | All workers |
| GET | `/api/workers/summary` | Today's summary |
| POST | `/api/workers` | Add worker |
| POST | `/api/workers/:id/attendance` | Mark attendance |
| DELETE | `/api/workers/:id` | Remove worker |

### Crops
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/crops` | All crop plans |
| POST | `/api/crops` | Create plan (auto-generates schedule) |
| PATCH | `/api/crops/:id/schedule/:scheduleId` | Mark task done |
| DELETE | `/api/crops/:id` | Delete plan |

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | All transactions |
| GET | `/api/expenses/summary` | Profit/loss summary |
| POST | `/api/expenses` | Add expense or income |
| DELETE | `/api/expenses/:id` | Delete transaction |

---

## 📁 Project Structure

```
agrotraker/
├── backend/
│   ├── server.js           # Express entry point
│   ├── seed.js             # Sample data seeder
│   ├── .env                # MongoDB URI + API keys
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routers
│   ├── controllers/        # Business logic
│   └── utils/
│       └── cropScheduler.js # 90-day schedule generator
│
└── SmartAgroApp/
    ├── App.js              # Root component
    ├── index.js            # RN entry point
    ├── src/
    │   ├── screens/        # 5 feature screens
    │   ├── components/     # Animated reusable components
    │   ├── navigation/     # Bottom tab navigator
    │   ├── services/       # API + Weather service
    │   ├── animations/     # Reanimated helpers
    │   └── utils/          # Theme tokens
    └── android/            # Native Android project
```

---

## 🌾 Supported Crop Schedules (Auto-generated)

- Peanut / Groundnut (90 days)
- Wheat (120 days)
- Rice / Paddy (115 days)
- Cotton (180 days)
- Tomato (90 days)
- Sugarcane (360 days)
- Any other crop → generic 14-task schedule

---

## ⚙️ Environment Variables

### `backend/.env`
```
MONGO_URI=mongodb+srv://...
PORT=5000
WEATHER_API_KEY=your_key
```

### `SmartAgroApp/.env`
```
API_BASE_URL=http://10.0.2.2:5000/api
WEATHER_API_KEY=your_key
```

> **Note:** `10.0.2.2` is the Android emulator's alias for `localhost`. For a real device on the same WiFi, replace with your machine's LAN IP (e.g. `192.168.1.5`).

---

## 🛠️ Troubleshooting

| Issue | Fix |
|---|---|
| `Metro bundler port in use` | `npx react-native start --reset-cache` |
| `App can't reach backend` | Make sure backend is running; use `10.0.2.2` for emulator |
| `Reanimated worklet error` | Confirm `react-native-reanimated/plugin` is last in `babel.config.js` |
| `WebView blank` | Enable internet permission in `AndroidManifest.xml` (already done) |
| `MongoDB connection failed` | Check your IP is whitelisted in Atlas Network Access |
