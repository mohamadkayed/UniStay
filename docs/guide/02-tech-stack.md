# 2. Tech stack

All the libraries of the front end are listed in `package.json`. **dependencies** are needed by the app in the browser. **devDependencies** are only used while developing (building, checking code).

<div class="code-path">package.json · 35 lines</div>

```json start=1
{
  "name": "client",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "axios": "^1.21.0",
    "lucide-react": "^1.64.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router-dom": "^7.18.5",
    "tailwindcss": "^4.3.3"
  },
  "devDependencies": {
    "@babel/core": "^7.29.7",
    "@eslint/js": "^10.0.1",
    "@rolldown/plugin-babel": "^0.2.4",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.1.2",
    "babel-plugin-react-compiler": "^1.0.0",
    "eslint": "^10.13.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.7",
    "globals": "^17.13.0",
    "vite": "^8.3.5"
  }
}
```

## React (`react`, `react-dom`)

**What it is.** A JavaScript library for building user interfaces out of **components**. A component is a function that returns what should appear on the screen (written in JSX, which looks like HTML inside JavaScript). When the data of a component changes (its **state**), React updates only the parts of the page that changed.

`react` contains the component system and the hooks (`useState`, `useEffect`…). `react-dom` puts the components into the real web page (see `main.jsx`, Chapter 4).

**Why React and not something else.**

- It is the most used front-end library, so there are many tutorials and answers online, and it is what employers ask for.
- Components let us build a piece once (for example `Button` or `DormCard`) and reuse it on many screens.
- Compared with **Angular**, React is smaller and easier to start with (no TypeScript or big framework rules required).
- Compared with **plain HTML + JavaScript**, React keeps the page in sync with the data automatically. We change state, React updates the page, and we never search the DOM by hand.

## Vite (`vite`, `@vitejs/plugin-react`)

**What it is.** The development server and build tool. `npm run dev` starts a local server on `http://localhost:5173` that reloads the page instantly when a file is saved. `npm run build` creates the optimised files for production in the `dist/` folder.

**Why Vite.** It is the tool the React team recommends for new projects since Create React App was deprecated. It starts in a second and updates the page instantly, even in a big project. It also reads `.env` files and gives us `import.meta.env.VITE_API_URL` (used in `api.js`).

<div class="code-path">vite.config.js · 13 lines</div>

```jsx start=1
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
})
```

- Line 9: `react()` lets Vite understand JSX and React fast refresh.
- Line 10: the **React Compiler** (came with the Vite React template). It automatically skips re-rendering parts of the page that did not change. This is why we almost never need `useMemo` or `useCallback`.
- Line 11: `tailwindcss()` connects Tailwind CSS v4 to Vite.

## Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`)

**What it is.** A CSS framework of small **utility classes**. Instead of writing a CSS file, we put classes directly on elements: `rounded-lg bg-black px-4 py-2 text-white` means "rounded corners, black background, padding, white text". Prefixes like `sm:`, `md:` and `lg:` apply a class only on bigger screens, which is how the app is **mobile-first**.

**Why Tailwind.**

- The design is a simple black-and-white system, and Tailwind's `neutral` color scale matches it exactly.
- No separate CSS file per component, so a component's look and its code stay in one file.
- Compared with **Bootstrap** or **MUI**, the app does not look like every other site, and `CLAUDE.md` does not allow UI kits.
- Version 4 needs no config file. The only setup is in `src/index.css` (Chapter 4).

## React Router (`react-router-dom`)

**What it is.** The library that maps **URLs to pages** inside a single-page app. When the user goes from `/` to `/search`, React Router shows a different component without reloading the whole page. It also gives us hooks such as `useNavigate` (go to another page from code), `useParams` (read `:id` from the URL) and `useSearchParams` (read `?city=Beirut`).

**Why React Router.** It is the standard router for React apps and the one `CLAUDE.md` requires. The alternatives (TanStack Router, Next.js) bring more concepts than this project needs.

## axios

**What it is.** A library for sending HTTP requests to the backend (GET, POST, PATCH…). It turns the server's JSON answer into a JavaScript object (`response.data`) and treats error status codes (400, 401, 404, 500) as errors we can `catch`.

**Why axios and not `fetch`.**

- With one **axios instance** (`services/api.js`) we set the base URL once and add the login token to every request automatically (an *interceptor*).
- `fetch` does not throw an error for a 404 or 500 answer; axios does, so our `try/catch` blocks work the same for every kind of failure.
- axios converts JSON automatically in both directions.

## lucide-react

**What it is.** A set of clean line icons as React components: `<Heart />`, `<Search />`, `<Bell />`. Each icon takes props like `size`.

**Why lucide.** The storyboard was drawn with Lucide icons, so the app matches the design exactly. Each icon is a separate component, so only the icons we use end up in the final build. `CLAUDE.md` allows lucide-react or our own SVGs from `assets/icons`.

## Development tools

| Tool | What it does for us |
|---|---|
| `eslint`, `@eslint/js` | `npm run lint` checks the code for mistakes (unused variables, wrong hook use…). |
| `eslint-plugin-react-hooks` | Checks the **rules of hooks** (e.g. hooks only at the top of a component, effect dependencies). |
| `eslint-plugin-react-refresh` | Makes sure files are written in a way Vite can hot-reload. |
| `babel-plugin-react-compiler`, `@babel/core`, `@rolldown/plugin-babel` | Run the React Compiler during the build. |
| `@types/react`, `@types/react-dom` | Type hints for the editor (we write plain JavaScript, these only help autocomplete). |
| `globals` | Tells ESLint about browser globals such as `window` and `localStorage`. |

## Things we deliberately did **not** use

`CLAUDE.md` keeps the stack small so every line can be explained:

| Not used | Why not |
|---|---|
| TypeScript | Plain JavaScript is easier to explain line by line. |
| Redux, Zustand, React Query | One Context (`AuthContext`) and our own small `useFetch` hook are enough. |
| react-hook-form, Formik, Zod, Yup | Forms use `useState` + our own `validators.js`, so the validation logic is visible. |
| MUI, shadcn, Chakra | The design is custom; Tailwind classes are enough. |
| A date library (moment, date-fns) | `timeAgo.js` and `formatDate.js` use plain `Date`. |
| Map APIs with keys | The details page uses a free Google Maps embed and the straight-line Haversine distance. |
