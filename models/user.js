const { ObjectId } = require('mongodb');
const { getDb } = require('../util/database');

const collection = () => getDb().collection('users');

let emailIndex;
function ensureEmailIndex() {
  if (!emailIndex) {
    emailIndex = collection()
      .createIndex({ email: 1 }, { unique: true })
      .catch((err) => {
        emailIndex = undefined;
        throw err;
      });
  }
  return emailIndex;
}

class User {
  constructor({ name, email, cart = { items: [] } }, id) {
    this.name = name;
    this.email = email;
    this.cart = cart;
    this._id = id ? new ObjectId(id) : undefined;
  }

  async save() {
    await ensureEmailIndex();
    const { _id, ...fields } = this;
    const { insertedId } = await collection().insertOne({ ...fields, createdAt: new Date() });
    this._id = insertedId;
    return this;
  }

  static findUserById(userId) {
    if (!ObjectId.isValid(userId)) return Promise.resolve(null);
    return collection().findOne({ _id: new ObjectId(userId) });
  }

  static async addToCart(userId, productId) {
    const user = await User.findUserById(userId);
    if (!user) return null;

    const cartItems = [...user.cart.items];
    const index = cartItems.findIndex((item) => item.productId.toString() === productId.toString());

    if (index >= 0) {
      cartItems[index].quantity = cartItems[index].quantity + 1;
    } else {
      cartItems.push({ productId: new ObjectId(productId), quantity: 1 });
    }

    const updatedCart = { items: cartItems };
    await collection().updateOne({ _id: user._id }, { $set: { cart: updatedCart } });
    return updatedCart;
  }

  static async getCart(userId) {
    const user = await User.findUserById(userId);
    if (!user) return null;

    const productIds = user.cart.items.map((item) => item.productId);
    const products = await getDb().collection('products').find({ _id: { $in: productIds } }).toArray();

    const cart = [];
    for (const item of user.cart.items) {
      const product = products.find((p) => p._id.toString() === item.productId.toString());
      if (product) cart.push({ ...product, quantity: item.quantity });
    }
    return cart;
  }

  static async deleteFromCart(userId, productId) {
    const user = await User.findUserById(userId);
    if (!user) return null;

    const cartItems = user.cart.items.filter((item) => item.productId.toString() !== productId.toString());

    const updatedCart = { items: cartItems };
    await collection().updateOne({ _id: user._id }, { $set: { cart: updatedCart } });
    return updatedCart;
  }

  static async addOrder(userId) {
    const user = await User.findUserById(userId);
    if (!user) return null;

    const products = await User.getCart(userId);
    if (products.length === 0) return { error: 'Cart is empty' };

    const order = {
      items: products.map((product) => ({
        product: {
          _id: product._id,
          title: product.title,
          price: product.price,
          description: product.description,
          imageUrl: product.imageUrl,
        },
        quantity: product.quantity,
      })),
      user: { _id: user._id, name: user.name },
      createdAt: new Date(),
    };

    const { insertedId } = await getDb().collection('orders').insertOne(order);
    order._id = insertedId;

    await collection().updateOne({ _id: user._id }, { $set: { cart: { items: [] } } });
    return { order };
  }

  static async getOrders(userId) {
    const user = await User.findUserById(userId);
    if (!user) return null;

    const orders = await getDb()
      .collection('orders')
      .find({ 'user._id': user._id })
      .sort({ createdAt: -1 })
      .toArray();
    console.log(`Orders for user ${userId}:`, JSON.stringify(orders, null, 2));
    return orders;
  }
}

module.exports = User;
