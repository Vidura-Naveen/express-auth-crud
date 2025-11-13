// src/models/userModel.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter product name']
    },
    type: {
      type: String,
      required: [true, 'Please enter product type'],
      unique: true
    },
    price: {
      type: Number,
      required: [true, 'Please enter product price']
    },
    quantity: {
      type: Number,
      required: [true, 'Please enter product quantity']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
