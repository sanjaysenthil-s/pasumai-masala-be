# Pasumai Masala Backend

A Node.js and Express REST API for managing product catalog data. It uses MongoDB through Mongoose and currently exposes product and category endpoints.

## Requirements

- Node.js compatible with the installed Express 5 and Mongoose 9 versions
- npm
- A MongoDB instance and connection URI

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:

   ```bash
   npm run dev
   ```

   For a normal start without file watching:

   ```bash
   npm start
   ```

The server connects to MongoDB before it begins listening. On startup, it logs the database connection and the configured port. If that port is already in use, set `PORT` to an available port in `.env` and restart the server.

## API

The active API base path is `/api/v1`. Requests with JSON bodies should use the `Content-Type: application/json` header.

There is currently no authentication middleware configured.

Product variant routes, controller, and model are present in the source tree, but their router is commented out in `src/app.js`. As a result, product variant endpoints are not currently available over HTTP.

## Development and tests

- `npm run dev` starts the server with Nodemon.
- `npm start` starts the server directly.
- `npm test` is a placeholder and exits with an error; no automated test suite is configured yet.
