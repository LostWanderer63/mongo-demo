const mongoose = require('mongoose');
const Product = require('../models/product');

function readProduct(body) {
  if (!body || !Object.keys(body).length) {
    return { error: 'Request body is empty. Send JSON with the header "Content-Type: application/json".' };
  }
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const price = Number(body.price);
  if (!title) return { error: 'title is required' };
  if (body.price === undefined || body.price === '' || !Number.isFinite(price) || price < 0) {
    return { error: 'price must be a positive number' };
  }
  return {
    data: {
      title,
      price,
      description: typeof body.description === 'string' ? body.description.trim() : '',
      imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '',
    },
  };
}

exports.getProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
};

exports.createProduct = async (req, res) => {
  const { data, error } = readProduct(req.body);
  if (error) return res.status(400).json({ message: error });
  const product = await Product.create(data);
  res.status(201).json(product);
};

exports.updateProduct = async (req, res) => {
  const { data, error } = readProduct(req.body);
  if (error) return res.status(400).json({ message: error });
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) return res.status(404).json({ message: 'Product not found' });

  const product = await Product.findByIdAndUpdate(productId, data, { returnDocument: 'after', runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

exports.deleteProduct = async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) return res.status(404).json({ message: 'Product not found' });

  const product = await Product.findByIdAndDelete(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.status(204).end();
};
