const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const inventorySchema = require('../models/inventory');
const revenueSchema = require('../models/revenue');
const buyboxSchema = require('../models/buybox');
const marketingSchema = require('../models/marketing');
const targetsSchema = require('../models/targets');
const { parseFile } = require('../utils/fileParser');

// Cache per-database connections and models
const dbCache = {};

function getDb(dbName) {
  // If no dbName provided, use default connection/database from server.js
  if (!dbName) {
    return mongoose.connection;
  }

  if (!dbCache[dbName]) {
    dbCache[dbName] = mongoose.connection.useDb(dbName, { useCache: true });
  }
  return dbCache[dbName];
}

function getModel(collectionName, dbName) {
  const db = getDb(dbName);

  if (collectionName === 'inventory') {
    return db.model('Inventory', inventorySchema);
  }
  if (collectionName === 'revenue') {
    return db.model('Revenue', revenueSchema);
  }
  if (collectionName === 'buybox') {
    return db.model('Buybox', buyboxSchema);
  }
  if (collectionName === 'marketing') {
    return db.model('Marketing', marketingSchema);
  }
  if (collectionName === 'targets') {
    return db.model('Targets', targetsSchema);
  }

  throw new Error(`Unknown collection type: ${collectionName}`);
}

/**
 * Generic upload handler: parse file and insertMany into the given collection
 */
async function handleUpload(req, res, collectionName) {
  if (!req.file || !req.file.path) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Use form-data with key "file".',
    });
  }

  const filePath = req.file.path;
  // Default to "pattex" (matches README) so uploads don't silently land in Mongo's default DB (often "test")
  // when Postman callers omit `dbName`.
  const dbName =
    (req.body && (req.body.dbName || req.body.database || req.body.db)) ||
    req.query.dbName ||
    req.query.database ||
    req.query.db ||
    'pattex';

  let Model;
  try {
    Model = getModel(collectionName, dbName);
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  try {
    const data = await parseFile(filePath);
    if (!Array.isArray(data) || data.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: 'File is empty or could not be parsed into records.',
      });
    }

    const result = await Model.insertMany(data);
    const count = result.length;

    // Remove temp file after successful insert
    try {
      fs.unlinkSync(filePath);
    } catch (e) {
      console.warn('Could not delete temp file:', filePath, e.message);
    }

    return res.status(200).json({
      success: true,
      message: `Successfully uploaded ${count} record(s) to ${collectionName} in database "${dbName || mongoose.connection.name}".`,
      count,
      database: dbName || mongoose.connection.name,
      collection: collectionName,
    });
  } catch (err) {
    // Clean up temp file on error
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (e) {}

    console.error(`Upload error (${collectionName}):`, err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to process file and save to database.',
    });
  }
}

exports.uploadInventory = (req, res) => handleUpload(req, res, 'inventory');
exports.uploadRevenue = (req, res) => handleUpload(req, res, 'revenue');
exports.uploadBuybox = (req, res) => handleUpload(req, res, 'buybox');
exports.uploadMarketing = (req, res) => handleUpload(req, res, 'marketing');
exports.uploadTargets = (req, res) => handleUpload(req, res, 'targets');
