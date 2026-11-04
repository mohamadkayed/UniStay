# UniStay Client

React (Vite) + Tailwind CSS v4 front end for UniStay, a student housing platform for Lebanon.

## How to run

```bash
npm install
cp .env.example .env   # then check VITE_API_URL
npm run dev            # http://localhost:5173
```

Other commands: `npm run lint`, `npm run build`.

The backend (Node/Express + MongoDB) is a separate folder and is built later.
`VITE_API_URL` must point to it (default `http://localhost:5000/api`).

## Folder guide (`src/`)

| Folder | What goes there |
|---|---|
| `components/ui` | Small reusable pieces: Button, Input, Select, Loader, Alert, EmptyState |
| `components/common` | Bigger shared pieces used by several pages (empty for now) |
| `layout` | Navbar, Footer, MainLayout (Navbar + page + Footer) |
| `pages/<screen>` | One folder per screen, with its section components |
| `context` | `AuthContext`: current user and token |
| `hooks` | `useAuth` |
| `services` | `api.js` (axios), `endpoints.js` (all URLs), `authService.js` |
| `routes` | `AppRoutes.jsx`: all the routes |
| `utils` | `constants.js` (fixed lists) and `validators.js` (form checks) |
| `assets/icons` | Own SVG icons |
