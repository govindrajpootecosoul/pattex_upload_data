const mongoose = require('mongoose');

// Flexible schema for revenue - accepts any fields from uploaded file
const revenueSchema = new mongoose.Schema({}, { strict: false });

module.exports = mongoose.model('Revenue', revenueSchema);
