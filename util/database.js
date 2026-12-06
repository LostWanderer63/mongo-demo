const mongoose = require('mongoose');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = process.env.MONGO_DB || 'shop';

let connecting;

function mongoConnect() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection.db);
  if (!connecting) {
    connecting = mongoose
      .connect(uri, { dbName, maxPoolSize: 10 })
      .then(() => {
        console.log(`Connected to MongoDB with Mongoose (${dbName})`);
        return mongoose.connection.db;
      })
      .catch((err) => {
        connecting = undefined;
        throw err;
      });
  }
  return connecting;
}

function getDb() {
  if (mongoose.connection.readyState !== 1) {
    throw new Error('No database connection. Call mongoConnect() before handling requests.');
  }
  return mongoose.connection.db;
}

async function closeConnection() {
  await mongoose.disconnect();
  connecting = undefined;
}

module.exports = { mongoConnect, getDb, closeConnection };
