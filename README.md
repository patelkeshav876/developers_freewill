# FreeWill — Music, Creativity & Developer Freedom

> **Code Without Limits. Create Without Permission.**
> *A little music. A lot of freedom. Unlimited creativity.*

FreeWill is a full-stack creative platform for developers combining an immersive full-screen HTML5 audio experience with a community showcase for experimental websites, tools, portfolios, and games.

---

## Project Structure

```text
FreeWill/
├── frontend/
│   ├── public/
│   │   ├── music/          # Local audio files (.wav / .mp3 / .ogg)
│   │   ├── backgrounds/    # Full-screen HD track background images
│   │   ├── covers/         # Album cover artwork
│   │   └── projects/       # Sample community project thumbnails
│   └── src/
│       ├── assets/
│       ├── backgrounds/    # MeadowBlush.tsx, FloatingMeadow.tsx, GlyphMeadow.tsx, CustomBackgroundLayer.jsx
│       ├── components/     # background/, common/, community/, layout/, music/
│       ├── context/        # MusicContext, AuthContext, CommunityContext
│       ├── data/           # musicConfig.js, sampleProjects.js
│       ├── hooks/          # usePlayerShortcuts.js
│       ├── music/          # Audio time/format helpers
│       ├── pages/          # Home, Music, Community, Explore, Submit, Profile, Join, About
│       ├── services/       # API client (api.js)
│       ├── styles/         # Tailwind + glassmorphism styles
│       └── utils/          # URL and form validation helpers
└── backend/
    ├── config/             # MongoDB connection (external URI + optional dev in-memory fallback)
    ├── controllers/        # authController, projectController, userController
    ├── middleware/         # JWT auth, URL/input validation, multer image upload
    ├── models/             # User & Project Mongoose schemas
    ├── routes/             # /api/auth, /api/projects, /api/users
    ├── seed/               # Initial sample developers and creations
    └── server.js           # Express application entrypoint
```

---

## Running Locally

### 1. Prerequisites
- Node.js 18+ (tested with Node v24)
- MongoDB (local `mongod`, MongoDB Atlas URI, or leave default dev fallback enabled via `ALLOW_INMEMORY_DB=true`)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # Configure MONGODB_URI and JWT_SECRET as needed
npm run dev
```
The API listens on `http://localhost:5000` and automatically seeds initial developer profiles and projects when the database is empty.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:5000`.

---

## Adding Your Own Music & Backgrounds

1. Place your original or properly licensed audio files (`.mp3`, `.wav`, `.ogg`) in `frontend/public/music/`, or use the **Add Songs** button directly inside the player's Playlists & Queue drawer for instant session playback.
2. Place matching album covers in `frontend/public/covers/` and HD backgrounds in `frontend/public/backgrounds/`.
3. Update `MUSIC_TRACKS` and `MUSIC_PLAYLISTS` inside `frontend/src/data/musicConfig.js`.
4. Interactive WebGL meadow scenes (`MeadowBlush.tsx`, `FloatingMeadow.tsx`, and `GlyphMeadow.tsx`) are integrated inside `frontend/src/backgrounds/` and wired into `CustomBackgroundLayer.jsx`. You can toggle between `Auto (Track Sync)`, `Sunset Meadow 3D`, `Floating Glade 3D`, `Glyph Meadow`, and `HD Artwork` directly inside the player UI.
