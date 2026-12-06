require('dotenv').config();

const mongoose = require('mongoose');
const { mongoConnect, getDb, closeConnection } = require('../util/database');

let created = 0;
const originalConnect = mongoose.connect.bind(mongoose);
mongoose.connect = (...args) => {
  created += 1;
  return originalConnect(...args);
};

async function main() {
  const results = await Promise.all([mongoConnect(), mongoConnect(), mongoConnect()]);
  const later = await mongoConnect();

  console.log('mongoose.connect() calls:', created);
  console.log('same db object every time:', results.every((db) => db === later) && later === getDb());

  await closeConnection();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
