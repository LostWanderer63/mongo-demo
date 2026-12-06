const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = process.env.MONGO_DB || 'shop';

let client;
let db;
let connecting;

function mongoConnect() {
  if (db) return Promise.resolve(db);
  if (!connecting) {
    client = new MongoClient(uri, { maxPoolSize: 10 });
    connecting = client
      .connect()
      .then(() => {
        db = client.db(dbName);
        console.log(`Connected to MongoDB (${dbName})`);
        return db;
      })
      .catch((err) => {
        connecting = undefined;
        client = undefined;
        throw err;
      });
  }
  return connecting;
}

function getDb() {
  if (!db) throw new Error('No database connection. Call mongoConnect() before handling requests.');
  return db;
}

async function closeConnection() {
  if (!client) return;
  await client.close();
  client = undefined;
  db = undefined;
  connecting = undefined;
}

module.exports = { mongoConnect, getDb, closeConnection };
