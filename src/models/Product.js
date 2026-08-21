const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, default: 'Unknown' },
  price: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  seller: { type: String, default: '' },
  platform: { type: String, required: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  availability: { type: String, default: 'In Stock' },
  deliveryEstimate: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  productUrl: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
