const User = require('../models/user');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.createUser = async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!name) return res.status(400).json({ message: 'name is required' });
  if (!EMAIL.test(email)) return res.status(400).json({ message: 'email is not valid' });

  try {
    const user = await new User({ name, email }).save();
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'A user with this email already exists' });
    throw err;
  }
};

exports.getUser = async (req, res) => {
  const user = await User.findUserById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};
