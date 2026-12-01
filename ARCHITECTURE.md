# Architecture

## Stack

- React 19 + Vite, JavaScript (`.jsx`)
- Tailwind CSS v4, brand tokens defined in `src/index.css` (`@theme`)
- Lint: oxlint

## Routing

- Library: `react-router` v7, used in data mode (`createBrowserRouter` + `RouterProvider`).
- All routes are declared in `src/router/index.jsx`.
- Route-level components live in `src/pages/` and are named `<Name>Page.jsx`.
- Shared layouts live in `src/components/layout/` and render child routes through `<Outlet />`.
- Unknown paths fall through to the `*` route (`NotFoundPage`).
