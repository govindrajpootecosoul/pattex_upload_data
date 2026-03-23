const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();
const PORT = process.env.PORT || 5012;

// Base MongoDB connection string (cluster only, no hardcoded database name)
const MONGODB_URI =
  'mongodb+srv://govindrajpoot760:eeNGiiphEb2egn5u@cluster0.2ift0zy.mongodb.net/?retryWrites=true&w=majority';

// Middleware
app.use(express.json());

// Upload API (must be before 404 handler)
app.use('/api/upload', uploadRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Pattex upload API is running.' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

// Connect to MongoDB and start server
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB cluster.');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log('Upload endpoints:');
      console.log('  POST http://localhost:' + PORT + '/api/upload/inventory?dbName=<your_db>');
      console.log('  POST http://localhost:' + PORT + '/api/upload/revenue?dbName=<your_db>');
      console.log('  POST http://localhost:' + PORT + '/api/upload/buybox?dbName=<your_db>');
      console.log('  POST http://localhost:' + PORT + '/api/upload/marketing?dbName=<your_db>');
      console.log('  POST http://localhost:' + PORT + '/api/upload/targets?dbName=<your_db>');
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
