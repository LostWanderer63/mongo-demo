# mongodb-backend

Small Express API backed by MongoDB, using the official `mongodb` driver (no Mongoose).

## Setup

```bash
npm install
cp .env.example .env      # point MONGO_URI at your server or Atlas cluster
npm run dev
```

No local MongoDB? Run one in Docker:

```bash
docker run -d --name mongo -p 27017:27017 mongo:8
```

For Atlas, paste the `mongodb+srv://...` string into `MONGO_URI`.

## Reusing one client

Opening a `MongoClient` is expensive: it does DNS lookups, TLS and auth, and it starts a connection pool. The app should do that once and share it. That logic lives in [`util/database.js`](util/database.js):

- `mongoConnect()` creates the client the first time and keeps the connected `db` in module scope. Node caches modules, so every file that requires `util/database` sees the same variables.
- While the first connect is still running, other callers get the same pending promise instead of starting a second client. If it fails, the promise is cleared so the next call can retry.
- `getDb()` returns the stored `db` synchronously. It throws if `mongoConnect()` hasn't finished, which catches the "forgot to connect" mistake straight away.
- `closeConnection()` closes the pool on shutdown (Ctrl+C).

`app.js` awaits `mongoConnect()` once before `listen()`. Controllers only ever call `getDb()`.

```js
const { getDb } = require('../util/database');
const products = await getDb().collection('products').find().toArray();
```

`npm run check` calls `mongoConnect()` four times (three at once, one later) and prints how many times the driver actually connected. It should be 1.

## Endpoints

| Method | Path | Body |
|---|---|---|
| GET | `/health` | |
| GET | `/products` | |
| GET | `/products/:id` | |
| POST | `/products` | `{ "title": "Pen", "price": 2.5, "description": "" }` |
| PUT | `/products/:id` | same as POST |
| DELETE | `/products/:id` | |
