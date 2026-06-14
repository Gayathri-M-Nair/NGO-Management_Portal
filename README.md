# NGO Volunteer & Event Management Portal — Phase 1

A full-stack NGO management portal built with React, TypeScript, Vite, Tailwind CSS, and Firebase.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v3
- **Routing:** React Router DOM v6
- **Forms:** React Hook Form
- **Notifications:** React Hot Toast
- **Backend/DB:** Firebase Authentication + Firestore

## Getting Started

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com) and create a new project.
2. Enable **Email/Password** authentication under **Authentication → Sign-in method**.
3. Create a **Firestore Database** (start in test mode for development).
4. Go to **Project Settings → General → Your apps** and register a Web app.
5. Copy the config values.

### 2. Environment Variables

Rename `.env` and fill in your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Install & Run

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Project Structure

```
src/
├── assets/
├── components/
│   ├── LoadingSpinner.tsx
│   ├── Navbar.tsx
│   ├── PageHeader.tsx
│   └── Sidebar.tsx
├── context/
│   └── AuthContext.tsx        # Global auth state, login/register/logout
├── layouts/
│   └── DashboardLayout.tsx    # Sidebar + Navbar wrapper
├── pages/
│   ├── DashboardPage.tsx      # Stats cards + activity feed
│   ├── EventsPage.tsx         # Placeholder (Phase 2)
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── VolunteersPage.tsx     # Placeholder (Phase 2)
├── routes/
│   └── ProtectedRoute.tsx     # Redirects unauthenticated users to /login
├── services/
│   └── firebase.ts            # Firebase app init
├── types/
│   └── index.ts               # Shared TypeScript types
├── App.tsx                    # Route definitions
└── main.tsx
```

## Firestore Data Model

```
users/
  {uid}/
    uid: string
    fullName: string
    email: string
    role: "volunteer" | "admin"
    createdAt: Timestamp
```

## Routes

| Path | Access | Description |
|---|---|---|
| `/login` | Public | Sign in page |
| `/register` | Public | Create account |
| `/dashboard` | Protected | Stats overview |
| `/volunteers` | Protected | Phase 2 placeholder |
| `/events` | Protected | Phase 2 placeholder |

## Phase 2 Preview

- Volunteers module: list, search, add, edit, delete
- Events module: create events, assign volunteers, track attendance
