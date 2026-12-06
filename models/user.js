const mongoose = require('mongoose');
const { getDb } = require('../util/database');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    cart: {
      items: [
        {
          _id: false,
          productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
          quantity: { type: Number, required: true, min: 1 },
        },
      ],
    },
  },
  { timestamps: true, versionKey: false }
);

userSchema.statics.findUserById = function (userId) {
  if (!mongoose.isValidObjectId(userId)) return Promise.resolve(null);
  return this.findById(userId);
};

userSchema.methods.addToCart = function (productId) {
  const cartItems = [...this.cart.items];
  const index = cartItems.findIndex((item) => item.productId.toString() === productId.toString());

  if (index >= 0) {
    cartItems[index].quantity = cartItems[index].quantity + 1;
  } else {
    cartItems.push({ productId, quantity: 1 });
  }

  this.cart = { items: cartItems };
  return this.save();
};

userSchema.methods.getCart = async function () {
  await this.populate('cart.items.productId');
  const cart = this.cart.items
    .filter((item) => item.productId)
    .map((item) => ({ ...item.productId.toJSON(), quantity: item.quantity }));
  this.depopulate('cart.items.productId');
  return cart;
};

userSchema.methods.removeFromCart = function (productId) {
  const cartItems = this.cart.items.filter((item) => item.productId.toString() !== productId.toString());
  this.cart = { items: cartItems };
  return this.save();
};

userSchema.methods.clearCart = function () {
  this.cart = { items: [] };
  return this.save();
};

userSchema.methods.addOrder = async function () {
  const products = await this.getCart();
  if (products.length === 0) return null;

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
    user: { _id: this._id, name: this.name },
    createdAt: new Date(),
  };

  const { insertedId } = await getDb().collection('orders').insertOne(order);
  order._id = insertedId;
  await this.clearCart();
  return order;
};

userSchema.methods.getOrders = async function () {
  const orders = await getDb()
    .collection('orders')
    .find({ 'user._id': this._id })
    .sort({ createdAt: -1 })
    .toArray();
  console.log(`Orders for user ${this._id}:`, JSON.stringify(orders, null, 2));
  return orders;
};

module.exports = mongoose.model('User', userSchema);
