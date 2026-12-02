# FleetTrack React Form Testing Demo

A small React + Vite project for a presentation about Vitest, React Testing Library, user-event and jest-dom.

## Requirements

- Node.js (18+ recommended)
- npm

## Install

```bash
npm install
```

## Run the app

```bash
npm run dev
```

## Run all tests once

```bash
npm run test:run
```

## Run tests in watch mode

```bash
npm test
```

## What the tests demonstrate

1. Successful form submission: the mock save function resolves and a success message appears.
2. Failed submission: the mock save function rejects and an error message appears.
3. Input preservation: after a failed submission, the name and email remain in the form.

## Important note

The app's `saveDriver` function in `src/App.jsx` only logs the driver to the browser console. It is a demo, not a connection to a real FleetTrack backend. The tests pass their own mocked save functions to the form so they can control success and failure responses.
