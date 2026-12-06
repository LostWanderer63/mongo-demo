const { ObjectId } = require('mongodb');
const { getDb } = require('../util/database');

const products = () => getDb().collection('products');

function toId(id) {
  if (!ObjectId.isValid(id)) {
    const err = new Error('Invalid product id');
    err.status = 400;
    throw err;
  }
  return new ObjectId(id);
}

function readBody(body) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const price = Number(body.price);
  if (!title) return { error: 'title is required' };
  if (!Number.isFinite(price) || price < 0) return { error: 'price must be a positive number' };
  return { product: { title, price, description: body.description?.trim() || '' } };
}

exports.list = async (req, res) => {
  const items = await products().find().sort({ createdAt: -1 }).toArray();
  res.json(items);
};

exports.get = async (req, res) => {
  const item = await products().findOne({ _id: toId(req.params.id) });
  if (!item) return res.status(404).json({ message: 'Product not found' });
  res.json(item);
};

exports.create = async (req, res) => {
  const { product, error } = readBody(req.body ?? {});
  if (error) return res.status(400).json({ message: error });
  const doc = { ...product, createdAt: new Date() };
  const { insertedId } = await products().insertOne(doc);
  res.status(201).json({ _id: insertedId, ...doc });
};

exports.update = async (req, res) => {
  const { product, error } = readBody(req.body ?? {});
  if (error) return res.status(400).json({ message: error });
  const updated = await products().findOneAndUpdate(
    { _id: toId(req.params.id) },
    { $set: product },
    { returnDocument: 'after' }
  );
  if (!updated) return res.status(404).json({ message: 'Product not found' });
  res.json(updated);
};

exports.remove = async (req, res) => {
  const { deletedCount } = await products().deleteOne({ _id: toId(req.params.id) });
  if (!deletedCount) return res.status(404).json({ message: 'Product not found' });
  res.status(204).end();
};
