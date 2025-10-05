// const mongoose = require('mongoose');

// // Define the schema (blueprint) for a Product
// const productSchema = new mongoose.Schema({
//   name: { type: String, required: true }, // Product name
//   price: { type: Number, required: true }, // Product price
//   description: String, // Optional description
//   category: String, // Optional category (e.g., 'Laptop', 'TV')
//   specs: Object // Flexible field for product specifications
// });

// // Create the model from the schema
// const Product = mongoose.model('Product', productSchema);

// module.exports = Product;
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: String,
  price: { type: Number, required: true },
  description: String,
  category: String,
  features: [String],
  warranty: String,
  stock: { type: Number, default: 0 },
  imageUrl: String,
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;