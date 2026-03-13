const mongoose = require('mongoose');

// Flexible inventory schema: accepts all fields from the uploaded file
const inventorySchema = new mongoose.Schema({}, { strict: false });

module.exports = mongoose.model('Inventory', inventorySchema);
