require('dotenv').config();

const express = require('express');
const { mongoConnect, getDb, closeConnection } = require('./util/database');
const shopRoutes = require('./routes/shop');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');
const users = require('./controllers/users');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/health', async (req, res) => {
  await getDb().command({ ping: 1 });
  res.json({ ok: true });
});

app.get('/', users.getUsersPage);
app.use('/admin', adminRoutes);
app.use('/users', userRoutes);
app.use(shopRoutes);

app.use((req, res) => res.status(404).json({ message: 'Not found' }));

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

async function start() {
  await mongoConnect();
  const server = app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

  const shutdown = async () => {
    server.close();
    await closeConnection();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
