const { ObjectId } = require('mongodb');
const { getDb } = require('../util/database');

const collection = () => getDb().collection('users');

let indexReady;
function ensureEmailIndex() {
  if (!indexReady) {
    indexReady = collection()
      .createIndex({ email: 1 }, { unique: true })
      .catch((err) => {
        indexReady = undefined;
        throw err;
      });
  }
  return indexReady;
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
}

module.exports = User;
