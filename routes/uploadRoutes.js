const express = require('express');
const multer = require('multer');
const path = require('path');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

// GET /api/upload - verify upload routes are mounted
router.get('/', (req, res) => {
  res.json({
    message: 'Upload API is active. Use POST with form-data key "file".',
    endpoints: [
      'POST /api/upload/inventory',
      'POST /api/upload/revenue',
      'POST /api/upload/buybox',
      'POST /api/upload/marketing',
      'POST /api/upload/targets',
    ],
  });
});

// Multer config: store in temp folder, keep original extension
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/temp');
    const fs = require('fs');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + (path.extname(file.originalname) || '.csv'));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.csv', '.xlsx', '.xls'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only .csv and .xlsx files are allowed.'));
    }
  },
});

// POST /api/upload/inventory - form-data key: file
router.post('/inventory', upload.single('file'), (req, res, next) => {
  uploadController.uploadInventory(req, res).catch(next);
});

// POST /api/upload/revenue
router.post('/revenue', upload.single('file'), (req, res, next) => {
  uploadController.uploadRevenue(req, res).catch(next);
});

// POST /api/upload/buybox
router.post('/buybox', upload.single('file'), (req, res, next) => {
  uploadController.uploadBuybox(req, res).catch(next);
});

// POST /api/upload/marketing
router.post('/marketing', upload.single('file'), (req, res, next) => {
  uploadController.uploadMarketing(req, res).catch(next);
});

// POST /api/upload/targets
router.post('/targets', upload.single('file'), (req, res, next) => {
  uploadController.uploadTargets(req, res).catch(next);
});

module.exports = router;
