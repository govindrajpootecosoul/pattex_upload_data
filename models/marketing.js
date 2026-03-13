const mongoose = require('mongoose');

// Flexible schema for marketing - accepts any fields from uploaded file
const marketingSchema = new mongoose.Schema({}, { strict: false });

module.exports = mongoose.model('Marketing', marketingSchema);
