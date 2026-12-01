// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// const morgan = require('morgan');
// const cookieParser = require('cookie-parser');
// const errorHandler = require('./middlewares/errorHandler');

// const app = express();

// app.use(helmet());
// app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
// app.use(morgan('dev'));
// app.use(express.json());
// app.use(cookieParser());

// app.get('/api/health', (req, res) => {
//   res.json({ success: true, message: 'Voice of Bamboo Wood API running' });
// });

// app.use('/api/auth', require('./routes/auth.routes'));
// app.use('/api/demo', require('./routes/demo.routes'));

// app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
// app.use(errorHandler);

// module.exports = app;




require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// "cross-origin" lets the React site (port 5173) show images served by this API (port 5000)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Voice of Bamboo Wood API running' });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/demo', require('./routes/demo.routes'));
app.use('/api/seller', require('./routes/seller.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/cart', require('./routes/cart.routes'));

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;