# Medical Device Inventory Dashboard

A multi-framework frontend dashboard for managing medical device inventory,
inspection risk, status changes, and location records.

This project demonstrates the same product experience implemented through four
frontend architecture entry points:

- Vanilla JavaScript
- React
- Vue
- Angular

Each mode can be selected from the architecture switcher in the UI. The active
framework is mounted at runtime, and the previous framework instance is
unmounted cleanly before the next one takes over.

## Run Locally

Install dependencies:

```shell
npm install
```

Start the Vite development server:

```shell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Summary

The app is frontend-only. It does not require MongoDB, Next.js, a backend
database, or an API server.

Device records are persisted in `localStorage`, and a mock socket service
simulates live device status updates in the browser. The UI includes search,
filters, sorting, local selection updates, inspection-risk analytics, chart
panels, activity history, and toast notifications.

## Multi-Framework Architecture

The project separates framework mounting from business logic:

- `src/frameworks/vanilla/`: mounts the Vanilla JavaScript Web Components app
- `src/frameworks/react/`: mounts the React runtime entry point
- `src/frameworks/vue/`: mounts the Vue runtime entry point
- `src/frameworks/angular/`: mounts the Angular runtime entry point
- `src/frameworks/architectureHost.js`: coordinates framework switching
- `src/app/`: shared controller, renderer, and application composition
- `src/domain/`: device selectors, inspection policy, metrics, and mutations
- `src/services/`: repository and mock realtime socket services
- `src/storage/`: localStorage adapter
- `src/components/`: shared Web Components used as the dashboard design system

React, Vue, and Angular are real runtime dependencies loaded through Vite
dynamic imports. They do not only change labels; each mode has its own mount and
unmount lifecycle.

## Features

- Multi-framework switcher for Vanilla JavaScript, React, Vue, and Angular
- Native Web Components with Shadow DOM and component-scoped CSS
- Shared domain/service/state layers across all framework modes
- Section-level rendering and local UI updates to reduce full-page refreshes
- URL-synced search, filters, sorting, selected device, and architecture mode
- `localStorage` persistence through a repository-style service
- Mock realtime device status updates
- Responsive dashboard layout for desktop, tablet, and mobile
- Operational analytics with readiness, status mix, inspection risk, and category charts

## Commands

```shell
npm run dev
npm run build
npm run preview
```
