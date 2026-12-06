const { ObjectId } = require('mongodb');
const { getDb } = require('../util/database');

const collection = () => getDb().collection('products');

function toObjectId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

class Product {
  constructor({ title, price, description = '', imageUrl = '' }, id) {
    this.title = title;
    this.price = price;
    this.description = description;
    this.imageUrl = imageUrl;
    this._id = id ? toObjectId(id) : undefined;
  }

  // Inserts a new product, or overwrites the fields of an existing one.
  async save() {
    const { _id, ...fields } = this;
    if (_id) {
      const { matchedCount } = await collection().updateOne({ _id }, { $set: fields });
      return matchedCount ? this : null;
    }
    const { insertedId } = await collection().insertOne({ ...fields, createdAt: new Date() });
    this._id = insertedId;
    return this;
  }

  static fetchAll() {
    return collection().find().sort({ createdAt: -1 }).toArray();
  }

  static findById(id) {
    const _id = toObjectId(id);
    return _id ? collection().findOne({ _id }) : Promise.resolve(null);
  }

  static async deleteById(id) {
    const _id = toObjectId(id);
    if (!_id) return false;
    const { deletedCount } = await collection().deleteOne({ _id });
    return deletedCount === 1;
  }
}

module.exports = Product;
