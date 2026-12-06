const Product = require('../models/product');

exports.getProducts = async (req, res) => {
  const products = await Product.fetchAll();
  res.json(products);
};

exports.getProduct = async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};
