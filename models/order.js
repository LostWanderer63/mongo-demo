const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    items: [
      {
        _id: false,
        product: {
          _id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
          title: { type: String, required: true },
          price: { type: Number, required: true },
          description: { type: String, default: '' },
          imageUrl: { type: String, default: '' },
        },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    user: {
      _id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      name: { type: String, required: true },
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Order', orderSchema);
