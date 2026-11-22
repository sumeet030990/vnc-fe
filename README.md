# fe-vnc

Web UI for VNC, built with React 19, Vite and Material UI. It talks to the [be-vnc](../be-vnc) backend API.

## Prerequisites

- Node.js 24+ and npm
- The be-vnc backend running (by default on `http://localhost:4000`)

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file and fill in the values
cp .env.example .env

# 3. Start the dev server
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`) and log in with one of the users seeded by the backend.

## Environment variables

Set these in `.env`, which is git-ignored. Vite only exposes variables that start with `VITE_`, and their values end up in the built JavaScript, so never put secrets here.

| Variable                     | Required | Default                 | Description                                        |
| ---------------------------- | -------- | ----------------------- | -------------------------------------------------- |
| `VITE_APP_NAME`              | No       | `App`                   | Name shown in the top bar, login screen and bills  |
| `VITE_BE_URL`                | No       | `http://localhost:4000` | Base URL of the be-vnc backend                     |
| `VITE_ALLOW_MULTI_COMPANIES` | No       | `false`                 | Listed in `.env.example`; not read by the code yet |

## Scripts

| Command                 | Description                                                         |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server with hot reload                           |
| `npm run build`         | Build the app into `dist/`                                          |
| `npm run build:desktop` | Build with `--mode desktop` (reads `.env.desktop` if present)       |
| `npm run preview`       | Serve the built `dist/` folder locally (run `npm run build` first)  |
| `npm run lint`          | Check the code with ESLint                                          |
| `npm run format`        | Format all files with Prettier (`npm run format:check` only checks) |

To serve the built UI from the backend, point be-vnc's `FRONTEND_DIR` at this project's `dist/` folder.

## Pages

Every page except `/login` needs a logged-in user. Unknown paths redirect to `/dashboard`.

| Route                            | Description                               |
| -------------------------------- | ----------------------------------------- |
| `/login`                         | Log in                                    |
| `/dashboard`                     | Summary numbers and quick links           |
| `/commission-bills`              | List commission bills                     |
| `/commission-bills/new`          | Create a bill                             |
| `/commission-bills/:id/edit`     | Edit a bill                               |
| `/commission-bills/:id/print`    | Printable bill (no top bar); share as PDF |
| `/reports/users`                 | Buyer and seller reports                  |
| `/reports/tds`                   | TDS report                                |
| `/users`, `/items`, `/companies` | Master data, opened from the account menu |

## Project structure

```
src/
  main.jsx            Starts the app: Redux, React Query, theme and router
  App.jsx             Route list
  theme.js            MUI theme (colors, shapes, typography)
  api/                One file per backend resource; client.js sends requests
  auth/               Login state hook and the RequireAuth route guard
  store/              Redux store (auth slice)
  layouts/            Top bar layout and navigation items
  components/table/   Shared table pieces built on material-react-table
  pages/              One folder per screen (bills, reports, users, items, companies)
  lib/                Shared helpers (query client, debounce hook)
```

## Tech stack

- **UI:** React 19, Material UI 9, MUI X Date Pickers, material-react-table
- **Data:** TanStack React Query for server data, Redux Toolkit for login state
- **Forms:** Formik with Yup validation
- **Routing:** React Router 7
- **PDF:** jsPDF and html2canvas-pro for sharing bills

See [project.md](project.md) for the UI and theme guidelines.



## Deployment

- login to server
- go to directory
- take latest pull
- run "npm run build"