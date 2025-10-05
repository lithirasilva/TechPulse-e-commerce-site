// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');

// const Product = require('./Product');
// const User = require('./User');
// const Order = require('./Order');

// const { issueSession, clearSession, authMiddleware } = require('./auth');

// const app = express();
// const PORT = 5000;

// // Enable CORS with credentials from your frontend
// app.use(cors({
//   origin: 'http://localhost:3000', // update this to your frontend origin
//   credentials: true,
// }));

// app.use(express.json());
// app.use(cookieParser());
// app.use(authMiddleware);

// // MongoDB connection
// mongoose.connect('mongodb://localhost:27017/ecommerce');
// const db = mongoose.connection;
// db.on('error', console.error.bind(console, 'connection error:'));
// db.once('open', () => console.log('Connected to MongoDB'));

// // Root
// app.get('/', (req, res) => {
//   res.send('API is running');
// });

// // Product routes
// app.post('/products', async (req, res) => {
//   try {
//     const product = new Product(req.body);
//     await product.save();
//     res.status(201).json(product);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });
// app.get('/products', async (req, res) => {
//   try {
//     const products = await Product.find();
//     res.json(products);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });
// app.put('/products/:id', async (req, res) => {
//   try {
//     const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!updatedProduct) return res.status(404).json({ error: 'Product not found' });
//     res.json(updatedProduct);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });
// app.delete('/products/:id', async (req, res) => {
//   try {
//     const deletedProduct = await Product.findByIdAndDelete(req.params.id);
//     if (!deletedProduct) return res.status(404).json({ error: 'Product not found' });
//     res.json({ message: 'Product deleted' });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // Auth routes
// app.post('/auth/register', async (req, res) => {
//   try {
//     const { username, email, password } = req.body;
    
//     // Validate input
//     if (!username || !password) {
//       return res.status(400).json({ error: 'Username and password are required' });
//     }
    
//     const exists = await User.findOne({ username });
//     if (exists) return res.status(409).json({ error: 'User exists' });

//     const user = await User.create({ username, email: email || null, password });
//     issueSession(res, { id: user._id.toString(), username: user.username });
//     res.json({
//       ok: true,
//       user: { id: user._id, username: user.username, email: user.email, role: user.role },
//     });
//   } catch (err) {
//     console.error('Registration error:', err);
//     res.status(500).json({ error: 'Registration failed' });
//   }
// });

// app.post('/auth/login', async (req, res) => {
//   try {
//     const { username, password } = req.body;
    
//     // Validate input
//     if (!username || !password) {
//       return res.status(400).json({ error: 'Username and password are required' });
//     }
    
//     // MUST NOT use .lean() here, or instance methods won't be available
//     const user = await User.findOne({ username });
//     if (!user) return res.status(401).json({ error: 'Invalid credentials' });

//     const valid = await user.comparePassword(password);
//     if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

//     issueSession(res, { id: user._id.toString(), username: user.username });
//     res.json({
//       ok: true,
//       user: { id: user._id, username: user.username, email: user.email, role: user.role },
//     });
//   } catch (err) {
//     console.error('Login error:', err);
//     res.status(500).json({ error: 'Login failed' });
//   }
// });

// app.post('/auth/logout', (_req, res) => {
//   clearSession(res);
//   res.json({ ok: true });
// });

// app.get('/auth/me', async (req, res) => {
//   if (!req.user) return res.status(401).json({ ok: false });
  
//   try {
//     const user = await User.findById(req.user.id).select('username email role');
//     if (!user) return res.status(401).json({ ok: false });
    
//     res.json({ 
//       ok: true, 
//       user: {
//         id: user._id,
//         username: user.username,
//         email: user.email,
//         role: user.role
//       }
//     });
//   } catch (err) {
//     console.error('Auth check error:', err);
//     res.status(500).json({ ok: false });
//   }
// });

// // Order routes
// app.post('/orders', async (req, res) => {
//   try {
//     const order = new Order(req.body);
//     await order.save();
//     res.status(201).json({ message: 'Order placed', order });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// app.get('/orders/:username', async (req, res) => {
//   try {
//     const orders = await Order.find({ user: req.params.username });
//     res.json(orders);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Product = require('./Product');
const User = require('./User');
const Order = require('./Order');
const Review = require('./Review');

const { issueSession, clearSession, authMiddleware } = require('./auth');
const { sendOrderConfirmation, sendPasswordResetEmail } = require('./emailService');

const app = express();
const PORT = process.env.PORT || 5000;

// Create uploads directory if it doesn't exist
const uploadsDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts, please try again later'
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  }
});

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
app.use(authMiddleware);
app.use('/uploads', express.static(uploadsDir));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => console.log('Connected to MongoDB'));

// ============ MIDDLEWARE ============
function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Validation middleware
function validatePassword(password) {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain an uppercase letter';
  if (!/[a-z]/.test(password)) return 'Password must contain a lowercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain a number';
  return null;
}

app.get('/', (req, res) => res.send('API is running'));

// ============ PRODUCT ROUTES ============
app.post('/products', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const productData = { ...req.body };
    if (req.file) {
      productData.imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }
    const product = new Product(productData);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/products', apiLimiter, async (req, res) => {
  try {
    const { page = 1, limit = 50, category, minPrice, maxPrice, search, inStock } = req.query;
    const query = {};
    
    if (category) query.category = new RegExp(category, 'i');
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    if (inStock === 'true') query.stock = { $gt: 0 };

    const products = await Product.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await Product.countDocuments(query);
    
    res.json({
      products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: 'Invalid product ID' });
  }
});

app.put('/products/:id', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) return res.status(404).json({ error: 'Product not found' });
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/products/:id', requireAdmin, async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ============ AUTH ROUTES ============
app.post('/auth/register', authLimiter, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ error: passwordError });
    
    const exists = await User.findOne({ username });
    if (exists) return res.status(409).json({ error: 'User exists' });

    const user = await User.create({ username, email: email || null, password });
    issueSession(res, { id: user._id.toString(), username: user.username, role: user.role });
    res.json({
      ok: true,
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/auth/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    issueSession(res, { id: user._id.toString(), username: user.username, role: user.role });
    res.json({
      ok: true,
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/auth/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

app.get('/auth/me', async (req, res) => {
  if (!req.user) return res.status(401).json({ ok: false });
  
  try {
    const user = await User.findById(req.user.id).select('username email role wishlist');
    if (!user) return res.status(401).json({ ok: false });
    
    res.json({ 
      ok: true, 
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        wishlist: user.wishlist || []
      }
    });
  } catch (err) {
    console.error('Auth check error:', err);
    res.status(500).json({ ok: false });
  }
});

// ============ USER ROUTES ============
app.get('/users', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const users = await User.find()
      .select('-password')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments();
    
    res.json({
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/users/:id', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: 'Invalid user ID' });
  }
});

app.put('/users/:id', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (req.user.role !== 'admin' && req.body.role) {
      delete req.body.role;
    }
    
    if (req.body.password) {
      const passwordError = validatePassword(req.body.password);
      if (passwordError) return res.status(400).json({ error: passwordError });
      
      const user = await User.findById(req.params.id);
      user.password = req.body.password;
      await user.save();
      return res.json({ message: 'Password updated successfully' });
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) return res.status(404).json({ error: 'User not found' });
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/users/:id', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ error: 'User not found' });
    
    if (req.user.id === req.params.id) clearSession(res);
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Wishlist routes
app.post('/users/:id/wishlist/:productId', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const user = await User.findById(req.params.id);
    if (!user.wishlist) user.wishlist = [];
    
    if (!user.wishlist.includes(req.params.productId)) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }
    
    res.json({ message: 'Added to wishlist', wishlist: user.wishlist });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/users/:id/wishlist/:productId', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const user = await User.findById(req.params.id);
    user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.productId);
    await user.save();
    
    res.json({ message: 'Removed from wishlist', wishlist: user.wishlist });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/users/:id/wishlist', requireAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const user = await User.findById(req.params.id).populate('wishlist');
    res.json(user.wishlist || []);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ============ ORDER ROUTES ============
app.post('/orders', requireAuth, async (req, res) => {
  try {
    const orderData = {
      ...req.body,
      user: req.user.username
    };
    
    // Check stock availability and update
    for (const item of orderData.products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      
      // Reduce stock
      product.stock -= item.quantity;
      await product.save();
    }
    
    const order = new Order(orderData);
    await order.save();
    
    // Send confirmation email
    const user = await User.findById(req.user.id);
    if (user.email) {
      await sendOrderConfirmation(user.email, order);
    }
    
    res.status(201).json({ message: 'Order placed', order });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/orders', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, username } = req.query;
    const query = {};
    
    if (status) query.status = status;
    if (username) query.user = username;
    
    const orders = await Order.find(query)
      .populate('products.productId')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });
    
    const total = await Order.countDocuments(query);
    
    res.json({
      orders,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/orders/user/:username', requireAuth, async (req, res) => {
  try {
    if (req.user.username !== req.params.username && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const orders = await Order.find({ user: req.params.username })
      .populate('products.productId')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/orders/:id', requireAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('products.productId');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    if (order.user !== req.user.username && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: 'Invalid order ID' });
  }
});

app.put('/orders/:id', requireAdmin, async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('products.productId');
    
    if (!updatedOrder) return res.status(404).json({ error: 'Order not found' });
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/orders/:id', requireAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    if (order.user !== req.user.username && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (req.user.role !== 'admin') {
      const orderAge = Date.now() - new Date(order.createdAt).getTime();
      const hoursOld = orderAge / (1000 * 60 * 60);
      if (hoursOld > 24) {
        return res.status(403).json({ error: 'Orders can only be cancelled within 24 hours' });
      }
    }
    
    // Restore stock
    for (const item of order.products) {
      const product = await Product.findById(item.productId);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }
    
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ============ REVIEW ROUTES ============
app.post('/products/:productId/reviews', requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    // Check if user has purchased this product
    const userOrders = await Order.find({ 
      user: req.user.username,
      'products.productId': req.params.productId,
      status: 'delivered'
    });
    
    if (userOrders.length === 0) {
      return res.status(403).json({ error: 'You can only review products you have purchased' });
    }
    
    // Check if user already reviewed
    const existingReview = await Review.findOne({
      productId: req.params.productId,
      userId: req.user.id
    });
    
    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }
    
    const review = new Review({
      productId: req.params.productId,
      userId: req.user.id,
      username: req.user.username,
      rating,
      comment
    });
    
    await review.save();
    
    // Update product average rating
    const reviews = await Review.find({ productId: req.params.productId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(req.params.productId, { 
      averageRating: avgRating,
      reviewCount: reviews.length
    });
    
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/products/:productId/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ STATS (Admin Dashboard) ============
app.get('/admin/stats', requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    
    const revenue = await Order.aggregate([
      { $match: { status: { $in: ['delivered', 'shipped'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    
    const recentOrders = await Order.find()
      .populate('products.productId')
      .limit(10)
      .sort({ createdAt: -1 });
    
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } })
      .limit(10)
      .sort({ stock: 1 });
    
    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      pendingOrders,
      totalRevenue: revenue[0]?.total || 0,
      recentOrders,
      lowStockProducts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});