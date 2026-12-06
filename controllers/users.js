const User = require('../models/user');
const Product = require('../models/product');
const { renderOrdersPage } = require('../views/orders');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.createUser = async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!name) return res.status(400).json({ message: 'name is required' });
  if (!emailPattern.test(email)) return res.status(400).json({ message: 'email is not valid' });

  try {
    const user = await new User({ name, email }).save();
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'A user with this email already exists' });
    throw err;
  }
};

exports.getUser = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.addToCart = async (req, res) => {
  const { userId } = req.params;
  const { productId } = req.body || {};

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const cart = await User.addToCart(userId, productId);
  if (!cart) return res.status(404).json({ message: 'User not found' });
  res.json(cart);
};

exports.getCart = async (req, res) => {
  const cart = await User.getCart(req.params.userId);
  if (!cart) return res.status(404).json({ message: 'User not found' });
  res.json(cart);
};

exports.deleteFromCart = async (req, res) => {
  const { userId, productId } = req.params;

  const updatedCart = await User.deleteFromCart(userId, productId);
  if (!updatedCart) return res.status(404).json({ message: 'User not found' });
  res.json(await User.getCart(userId));
};

exports.createOrder = async (req, res) => {
  const result = await User.addOrder(req.params.userId);
  if (!result) return res.status(404).json({ message: 'User not found' });
  if (result.error) return res.status(400).json({ message: result.error });
  res.status(201).json(result.order);
};

exports.getOrders = async (req, res) => {
  const orders = await User.getOrders(req.params.userId);
  if (!orders) return res.status(404).json({ message: 'User not found' });
  res.json(orders);
};

exports.getOrdersPage = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return res.status(404).send('User not found');
  const orders = await User.getOrders(req.params.userId);
  res.send(renderOrdersPage(user, orders));
};
