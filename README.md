# 🍽️ Calorie Shalorie

**Calorie Shalorie** is a lightweight, personal food journal for recording daily meals and understanding calorie and protein intake. It is designed for quick use on a phone, with a responsive desktop layout, warm editorial styling, and light and dark themes.

The frontend is a standalone React application. It uses the existing Tracc account and documented Tracc API for login and food data; it does not connect directly to Supabase.

---

## ✨ Features

- **Daily food journal** — Browse a date and view its entries in chronological order.
- **Meal logging** — Describe what you ate and choose a meal type and logged time.
- **Nutrition estimate review** — Request an estimate from the Tracc backend, review the suggested food items and values, then save the entry.
- **Edit and delete** — Update a saved entry or remove it from the journal.
- **Daily summary** — See total calories, protein, and number of logged meals for the selected date.
- **Light and dark themes** — Switch themes; the choice is saved in browser local storage.
- **Installable PWA** — Add the app to a supported browser or device home screen. The app shell can open offline, while food data and estimate requests still require a network connection.

---

## 🔄 How It Works

1. Sign in with your Tracc username and password.
2. Select a date and review its food entries.
3. Add a meal by entering a description and logged time.
4. The frontend asks Tracc to estimate nutrition. Review the returned food items and values before saving.
5. Tracc stores the entry and its items. The daily summary is calculated from the values returned by the API.

The frontend does not call an LLM provider directly. Nutrition estimation is handled through the Tracc API.

---

## 🛠 Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Backend API:** Tracc (Django API)
- **PWA:** Web App Manifest and a small service worker for the static app shell

---

## ⚡ Getting Started

### Requirements

- Node.js 20.19+ or 22.12+
- A running Tracc backend with the Calorie Shalorie API endpoints enabled

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the API URL

Copy `.env.example` to `.env` and set the URL of your Tracc backend:

```env
VITE_TRACC_API_URL=http://127.0.0.1:8000
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

`VITE_TRACC_API_URL` is the backend origin only; the frontend adds API paths such as `/api/auth/login/`. Do not put secrets or service-role keys in frontend environment variables. Vite variables prefixed with `VITE_` are included in client code.

### 3. Allow the frontend origin in Tracc

Add the local Vite origin to the backend's `CORS_ALLOWED_ORIGINS`, such as `http://localhost:5173` or `http://127.0.0.1:5173`, depending on the URL used in your browser. The browser must be allowed to make cross-origin requests to Tracc.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

---

## 📡 Tracc API Integration

The frontend uses these backend routes:

| Action | Request |
| --- | --- |
| Sign in | `POST /api/auth/login/` |
| Refresh access token | `POST /api/token/refresh/` |
| List entries for a date range | `GET /api/intakes/?...` |
| Estimate an intake | `POST /api/intakes/estimate/` |
| Save an intake | `POST /api/intakes/` |
| Edit an intake | `PATCH /api/intakes/{id}/` |
| Delete an intake | `DELETE /api/intakes/{id}/` |

The app keeps the access token in memory and stores the refresh token with the minimal user identity in `sessionStorage` for the current tab. On reload, it attempts to refresh the access token before opening the journal. Protected requests use a bearer token and retry once after an unauthorized response. Signing out clears the saved client session.

Login/API authentication and data access remain in `src/services/traccAuthService.ts` and `src/services/intakeService.ts`, separate from the UI components.

---

## 📱 PWA and Offline Use

The production build includes a manifest, app icons, and a service worker. The service worker caches the app shell and local static files only. It does not cache authenticated API responses, diary data, tokens, or nutrition estimate requests. There is no offline write queue; adding, estimating, editing, deleting, and loading entries require a connection.

For a local production preview:

```bash
npm run build
npm run preview
```

Open the preview URL on `localhost` to check installation support. On Android Chrome, use the browser menu and choose **Install app** or **Add to Home screen**. On iOS, open the site in Safari, tap **Share**, then **Add to Home Screen**.

For deployed use, serve the app over HTTPS and configure the backend to allow the deployed frontend origin.

---

## 📜 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite's local development server. |
| `npm run build` | Type-check the project and create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |

---

## 📁 Project Structure

```text
public/                 PWA manifest, service worker, and app icons
src/
  components/           Login, intake forms, meal cards, and shared UI
  pages/                Main food journal screen
  services/             Tracc authentication and intake API calls
  types/                Intake and nutrition API types
  App.tsx                Session and theme setup
  main.tsx               React entry point and service worker registration
```

---

## 🔒 Privacy and Data

Food entries are sent to and stored by the Tracc backend under its existing authentication and authorization rules. The service worker only stores static frontend resources. Keep the backend URL in `.env` locally and configure it as a frontend environment variable in your hosting provider for production.
