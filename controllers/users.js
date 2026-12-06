const mongoose = require('mongoose');
const User = require('../models/user');
const Product = require('../models/product');
const { renderOrdersPage } = require('../views/orders');
const { renderShopPage } = require('../views/shop');
const { renderCartPage } = require('../views/cart');
const { renderUsersPage } = require('../views/users');

const fromForm = (req) => Boolean(req.is('application/x-www-form-urlencoded'));

function fail(req, res, status, message) {
  if (fromForm(req) || req.method === 'GET') return res.status(status).send(message);
  return res.status(status).json({ message });
}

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
  const { productId } = req.body || {};
  const product = mongoose.isValidObjectId(productId) ? await Product.findById(productId) : null;
  if (!product) return fail(req, res, 404, 'Product not found');

  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');

  await user.addToCart(product._id);
  if (fromForm(req)) return res.redirect(`/users/${user._id}/cart/page`);
  res.json(user.cart);
};

exports.getCart = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(await user.getCart());
};

exports.deleteFromCart = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');

  await user.removeFromCart(req.params.productId);
  if (req.method === 'POST') return res.redirect(`/users/${user._id}/cart/page`);
  res.json(await user.getCart());
};

exports.createOrder = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');

  const order = await user.addOrder();
  if (fromForm(req)) return res.redirect(`/users/${user._id}/orders/page`);
  if (!order) return res.status(400).json({ message: 'Cart is empty' });
  res.status(201).json(order);
};

exports.getOrders = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(await user.getOrders());
};

exports.getUsersPage = async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.send(renderUsersPage(users));
};

exports.getShopPage = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');
  const products = await Product.find().sort({ createdAt: -1 });
  res.send(renderShopPage(user, products));
};

exports.getCartPage = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');
  res.send(renderCartPage(user, await user.getCart()));
};

exports.getOrdersPage = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return fail(req, res, 404, 'User not found');
  res.send(renderOrdersPage(user, await user.getOrders()));
};
