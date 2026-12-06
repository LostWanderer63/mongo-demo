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

## Structure

- `models/product.js`: the `Product` class. `save()` inserts a new product, or updates one when it was built with an id. It also has static `fetchAll()`, `findById(id)` and `deleteById(id)`.
- `controllers/shop.js`: read-only handlers for customers.
- `controllers/admin.js`: create, list, update and delete.

## Endpoints

Shop:

| Method | Path |
|---|---|
| GET | `/products` |
| GET | `/products/:productId` |

Admin:

| Method | Path | Body |
|---|---|---|
| GET | `/admin/products` | |
| POST | `/admin/products` | `{ "title": "Pen", "price": 2.5, "description": "", "imageUrl": "" }` (JSON or form) |
| PUT | `/admin/products/:productId` | same as POST |
| DELETE | `/admin/products/:productId` | |

`GET /health` pings the database.

## Viewing the data

Open MongoDB Compass, connect to `mongodb://127.0.0.1:27017`, then open `shop` › `products`.
