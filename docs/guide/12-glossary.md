# 12. Glossary

| Term | Meaning |
|---|---|
| **Accessibility (a11y)** | Making the app usable by everyone, including people using a keyboard or a screen reader. |
| **API** | The set of URLs the backend offers (e.g. `POST /api/auth/login`). |
| **API contract** | The agreed list of URLs, request bodies and answers (in `CLAUDE.md`), so front end and backend match. |
| **`aria-*` attributes** | HTML attributes that give screen readers extra information (`aria-label`, `aria-pressed`, `aria-current`, `aria-live`). |
| **async / await** | Syntax to wait for a Promise inside a function marked `async`. |
| **axios** | Library for HTTP requests. |
| **Backend** | The server part (Node/Express + MongoDB) that stores data and checks permissions. |
| **Base URL** | The start of every API URL (`http://localhost:5000/api`), set once in `api.js`. |
| **Bearer token** | A token sent in the `Authorization: Bearer …` header to prove who is calling. |
| **Breakpoint** | A screen width where the layout changes (`sm` 640 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px). |
| **Build** | `npm run build`: turning the source into optimised files in `dist/`. |
| **Cleanup function** | The function returned by a `useEffect`; it runs before the next run and when the component disappears. |
| **Component** | A function that returns JSX; a reusable piece of UI. |
| **Conditional rendering** | Showing something only when a condition is true (`&&`, ternary, early return). |
| **Context** | React's way to share data with many components without props (`AuthContext`). |
| **Controlled input** | An input whose value comes from state and updates the state on change. |
| **CORS** | A browser rule about which sites may call an API; the backend must allow the front-end's address. |
| **Dependency array** | The second argument of `useEffect` / `useFetch`: when a value in it changes, the code runs again. |
| **Derived value** | A value calculated from state/props during render instead of being stored. |
| **Destructuring** | Taking fields out of an object or array: `const { user } = useAuth()`. |
| **DOM** | The browser's tree of elements that makes up the page. |
| **Endpoint** | One URL of the API (`/dorms/:id`). |
| **`.env` file** | Settings for the environment (`VITE_API_URL`, `VITE_USE_MOCK`). |
| **ERD** | Entity Relationship Diagram: the database collections and their fields. |
| **ESLint / lint** | A tool that checks code for mistakes (`npm run lint`). |
| **Fragment** | `<>…</>`: groups elements without adding an HTML element. |
| **Haversine formula** | Formula for the straight-line distance between two GPS points. |
| **Hook** | A function starting with `use` that lets components use React features (`useState`, `useEffect`…). |
| **HTTP methods** | GET (read), POST (create/send), PATCH (change part), DELETE (remove). |
| **HTTP status code** | The number in a server answer: 200 OK, 400 bad request, 401 not logged in, 403 forbidden, 404 not found, 500 server error. |
| **Interceptor** | An axios function that runs before every request (or after every response). |
| **JSON** | Text format for data exchanged with the server. |
| **JSX** | HTML-like syntax inside JavaScript used by React. |
| **JWT** | JSON Web Token: the kind of token the backend will give at login. |
| **`key` prop** | A unique id for each item in a list so React can track it. |
| **Layout route** | A `<Route>` without a path that wraps child routes in a layout (`MainLayout`). |
| **Lazy loading** | Loading something only when needed (`loading="lazy"` images). |
| **`localStorage`** | Browser storage that survives a refresh; holds the token and user. |
| **Mock mode** | Services answering with fake data (`VITE_USE_MOCK=true`) until the backend exists. |
| **Mobile-first** | Designing for phones first and adding changes for bigger screens. |
| **Optional chaining `?.`** | Reads a property only if the object exists, otherwise gives `undefined`. |
| **Outlet** | The place in a layout where React Router puts the child page. |
| **Pagination** | Splitting results into pages. |
| **Promise** | An object for a value that will arrive later (or fail). |
| **Props** | The inputs of a component. |
| **Query string / search params** | The `?key=value&…` part of a URL. |
| **React Compiler** | A build step that automatically avoids unnecessary re-renders. |
| **React Router** | Library that maps URLs to pages in a single-page app. |
| **Re-render** | React running a component again to update the screen after state or props change. |
| **Responsive** | A layout that adapts to the screen size. |
| **Route guard** | A component that allows or redirects access to a page (`ProtectedRoute`, `GuestRoute`). |
| **Screen reader** | Software that reads the page aloud for blind or low-vision users. |
| **Service** | A file in `services/` with functions that call the backend. |
| **Single-page application (SPA)** | An app that loads one HTML page and changes the content with JavaScript. |
| **Spread `...`** | Copies the items of an array or the fields of an object into a new one. |
| **State** | Data a component remembers between renders; changing it re-renders. |
| **StrictMode** | A development helper that runs some code twice to reveal bugs. |
| **`structuredClone`** | Built-in function that makes a deep copy of an object. |
| **Tailwind CSS** | CSS framework of small utility classes used directly in `className`. |
| **Template literal** | A string with backticks that can contain `${values}`. |
| **Ternary operator** | `condition ? valueIfTrue : valueIfFalse`. |
| **Token** | A string the backend gives at login; sent with requests to prove identity. |
| **Updater function** | Passing a function to a state setter: `setCount((old) => old + 1)`. |
| **URL parameter** | A variable part of a path, like `:id` in `/dorms/:id`. |
| **User enumeration** | Discovering which accounts exist by reading different error messages; avoided in Forgot password. |
| **Utility function** | A small pure helper in `utils/` (same input → same output). |
| **Validation** | Checking user input before sending it (`validators.js`). |
| **Vite** | The dev server and build tool. |
| **XSS** | Cross-site scripting: an attack that runs a malicious script inside the page. |
