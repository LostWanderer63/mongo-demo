// Shows that the client is created once, however many times mongoConnect is called.
require('dotenv').config();

const { MongoClient } = require('mongodb');
const { mongoConnect, getDb, closeConnection } = require('../util/database');

let created = 0;
const originalConnect = MongoClient.prototype.connect;
MongoClient.prototype.connect = function (...args) {
  created += 1;
  return originalConnect.apply(this, args);
};

async function main() {
  const results = await Promise.all([mongoConnect(), mongoConnect(), mongoConnect()]);
  const later = await mongoConnect();

  console.log('connect() calls on the driver:', created);
  console.log('same db object every time:', results.every((db) => db === later) && later === getDb());

  await closeConnection();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
