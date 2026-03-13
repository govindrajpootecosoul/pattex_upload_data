const fs = require('fs');
const path = require('path');
const Inventory = require('../models/inventory');
const Revenue = require('../models/revenue');
const Buybox = require('../models/buybox');
const Marketing = require('../models/marketing');
const { parseFile } = require('../utils/fileParser');

const ModelMap = {
  inventory: Inventory,
  revenue: Revenue,
  buybox: Buybox,
  marketing: Marketing,
};

/**
 * Generic upload handler: parse file and insertMany into the given model
 */
async function handleUpload(req, res, collectionName) {
  if (!req.file || !req.file.path) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Use form-data with key "file".',
    });
  }

  const filePath = req.file.path;
  const Model = ModelMap[collectionName];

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
      message: `Successfully uploaded ${count} record(s) to ${collectionName}.`,
      count,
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
