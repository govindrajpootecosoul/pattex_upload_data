const mongoose = require('mongoose');

// Flexible schema for buybox - accepts any fields from uploaded file
const buyboxSchema = new mongoose.Schema({}, { strict: false });

module.exports = mongoose.model('Buybox', buyboxSchema);
