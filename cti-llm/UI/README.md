# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.




src/
│
├── api/                      # API utilities for each backend domain
│   ├── ip.js
│   ├── incident.js
│   ├── search.js
│   ├── stats.js
│   ├── alerts.js
│   ├── feeds.js
│   ├── response.js
│   ├── user.js
│   └── auth.js
│
├── pages/                    # Route-level components (pages/views)
│   ├── IpPage.jsx
│   ├── IncidentsPage.jsx
│   ├── SearchPage.jsx
│   ├── StatsPage.jsx
│   ├── AlertsPage.jsx
│   ├── FeedsPage.jsx
│   ├── ResponsePage.jsx
│   ├── UsersPage.jsx
│   └── LoginPage.jsx
│
├── components/               # Shared/reusable UI components
│   ├── IpTable.jsx
│   ├── IncidentTable.jsx
│   ├── SearchForm.jsx
│   ├── StatsChart.jsx
│   ├── AlertsList.jsx
│   ├── FeedList.jsx
│   ├── ResponseActions.jsx
│   ├── UserList.jsx
│   └── AuthForm.jsx
│
├── layouts/                  # Layout/shell components (optional)
│   └── MainLayout.jsx
│
├── hooks/                    # Custom React hooks
│   ├── useIncidents.js
│   ├── useAuth.js
│   └── useSearch.js
│
├── utils/                    # Utility functions
│   └── formatDate.js
│
├── styles/                   # CSS or preprocessor files
│   └── main.css
│
├── App.jsx                   # Main app component with router
├── main.jsx                  # Entry point
└── vite-env.d.ts             # (TypeScript only)