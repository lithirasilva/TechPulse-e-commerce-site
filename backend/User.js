// const mongoose = require('mongoose');
// const bcrypt = require('bcrypt');

// // Explicit connection is not needed if server.js already connects to mongodb://localhost:27017/ecommerce
// // Mongoose will use that connection and DB.

// const userSchema = new mongoose.Schema(
//   {
//     username: { type: String, unique: true, required: true, index: true },
//     email: { type: String, unique: false, required: false, default: null },
//     password: { type: String, required: true },
//     role: { type: String, default: 'customer' },
//   },
//   { timestamps: true, collection: 'users' } // ensures collection name is "users"
// );

// // Hash password on create/update when modified
// userSchema.pre('save', async function (next) {
//   if (!this.isModified('password')) return next();
//   try {
//     const salt = await bcrypt.genSalt(10);
//     this.password = await bcrypt.hash(this.password, salt);
//     next();
//   } catch (err) {
//     next(err);
//   }
// });

// // Instance method to compare password
// userSchema.methods.comparePassword = function (candidate) {
//   return bcrypt.compare(candidate, this.password);
// };

// module.exports = mongoose.model('User', userSchema);



const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, unique: true, required: true, index: true },
    email: { type: String, unique: false, required: false, default: null },
    password: { type: String, required: true },
    role: { type: String, default: 'customer', enum: ['customer', 'admin'] },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true, collection: 'users' }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);