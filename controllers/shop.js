const mongoose = require('mongoose');
const Product = require('../models/product');

exports.getProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
};

exports.getProduct = async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) return res.status(404).json({ message: 'Product not found' });

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};
