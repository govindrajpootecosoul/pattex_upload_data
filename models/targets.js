const mongoose = require('mongoose');

const { Schema } = mongoose;

// Targets file columns may vary; allow flexible ingestion.
const targetsSchema = new Schema({}, { strict: false });

module.exports = targetsSchema;

