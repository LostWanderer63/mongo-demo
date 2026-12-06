# mongodb-backend

Small Express API backed by MongoDB, using Mongoose.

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

## Connecting with Mongoose

Connecting is expensive: DNS lookups, TLS, auth and a connection pool. The app does it once and shares it. That logic lives in [`util/database.js`](util/database.js):

- `mongoConnect()` calls `mongoose.connect()` the first time. While that is still running, other callers get the same pending promise instead of connecting again. If it fails, the promise is cleared so the next call can retry.
- `getDb()` returns `mongoose.connection.db`, the native database behind Mongoose. It throws if `mongoConnect()` hasn't finished, which catches the "forgot to connect" mistake straight away.
- `closeConnection()` calls `mongoose.disconnect()` on shutdown (Ctrl+C).

`app.js` awaits `mongoConnect()` once before `listen()`. Products, users and orders all use Mongoose models.

```js
const Product = require('../models/product');
const products = await Product.find();
const product = await Product.findById(productId);
```

`npm run check` calls `mongoConnect()` four times (three at once, one later) and prints how many times `mongoose.connect()` actually ran. It should be 1.

## Structure

- `models/product.js`: the Mongoose `Product` model. The schema requires `title` and a `price` of 0 or more, defaults `description` and `imageUrl` to `''`, and adds `createdAt` and `updatedAt`. It is stored in the `products` collection.
- `controllers/shop.js`: read-only handlers for customers: `Product.find()` for all products, newest first, and `Product.findById()` for one.
- `controllers/admin.js`: create, list, update and delete with `Product.create`, `find`, `findByIdAndUpdate` and `findByIdAndDelete`.
- `models/order.js`: the Mongoose `Order` model. Each order holds `items` (a copy of each product's `_id`, title, price, description and image, plus `quantity`) and `user` (`_id` and `name`), and gets `createdAt` and `updatedAt`. It is stored in the `orders` collection.
- `views/`: page HTML. `layout.js` has the shared nav and styles; `users.js`, `shop.js`, `cart.js` and `orders.js` build each page.
- `models/user.js`: the Mongoose `User` model. The schema requires `name` and a unique, lowercase `email`, and holds `cart.items` as `{ productId, quantity }` where `productId` refers to `Product`. Static `findUserById(userId)` looks a user up. Instance methods: `addToCart(productId)` raises the quantity if the product is already in the cart (found with `findIndex`) or adds it, `getCart()` fills in product details with `populate`, `removeFromCart(productId)` saves a filtered cart, and `clearCart()` empties it. `addOrder()` saves the cart's products as an `Order` with the user's `_id` and name, then clears the cart. `getOrders()` finds the user's orders by `user._id`, newest first.

## Pages

Start the server and open http://localhost:3000. Pick a user, then:

- **Shop** (`/users/:userId/shop`): every product with an **Add to cart** button. Clicking it adds the product and opens the cart.
- **Cart** (`/users/:userId/cart/page`): items, quantities and total, a **Delete** button per item and an **Order now** button. Ordering opens the orders page.
- **Orders** (`/users/:userId/orders/page`): past orders with totals, newest first.

The buttons are plain HTML forms. They post to the same routes as the JSON API; when a request comes from a form, the server redirects to the next page instead of returning JSON. HTML forms can't send `DELETE`, so the Delete button posts to `/users/:userId/cart/:productId/delete`. The page HTML is built in `views/`, and every product title and description is escaped.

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

Users:

| Method | Path | Body |
|---|---|---|
| POST | `/users` | `{ "name": "Asha Rao", "email": "asha@example.com" }` |
| GET | `/users/:userId` | |
| GET | `/users/:userId/cart` | returns cart items with product details and `quantity` |
| POST | `/users/:userId/cart` | `{ "productId": "..." }`: adds 1; same product again raises its `quantity`, other items stay |
| DELETE | `/users/:userId/cart/:productId` | removes that product (any quantity), returns the updated cart |
| POST | `/users/:userId/orders` | turns the cart into an order and empties the cart. 400 if the cart is empty |
| GET | `/users/:userId/orders` | lists the user's orders, newest first, and logs them on the server |
| GET | `/users/:userId/orders/page` | HTML page listing the user's orders with totals |
| GET | `/users/:userId/shop` | HTML shop page with Add to cart buttons |
| GET | `/users/:userId/cart/page` | HTML cart page with Delete and Order now buttons |
| POST | `/users/:userId/cart/:productId/delete` | form version of the cart DELETE; redirects to the cart page |

Users and orders are one to many: each order stores the user's `_id`, so one user can have many orders. A product's details are copied into the order, so later price changes don't alter past orders.

A stored user looks like this:

```json
{
  "_id": "6b15749767a5895fc71d8cc1",
  "name": "Asha Rao",
  "email": "asha@example.com",
  "cart": { "items": [] },
  "createdAt": "2026-12-06T14:43:35.961Z"
}
```

`GET /health` pings the database.

## Viewing the data

Open MongoDB Compass, connect to `mongodb://127.0.0.1:27017`, then open `shop` › `products`.
