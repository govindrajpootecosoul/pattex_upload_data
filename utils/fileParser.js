const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');

/**
 * Parse CSV file and return array of JSON objects
 * @param {string} filePath - Path to the CSV file
 * @returns {Promise<Array<Object>>}
 */
function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv({ mapHeaders: ({ header }) => header.trim() }))
      .on('data', (row) => results.push(cleanRow(row)))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

/**
 * Parse Excel file and return array of JSON objects (first sheet)
 * @param {string} filePath - Path to the Excel file
 * @returns {Promise<Array<Object>>}
 */
function parseXLSX(filePath) {
  return new Promise((resolve, reject) => {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      resolve(data.map(cleanRow));
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Clean row: trim strings, handle empty values
 */
function cleanRow(row) {
  const cleaned = {};
  for (const [key, value] of Object.entries(row)) {
    const k = typeof key === 'string' ? key.trim() : key;
    if (value === '' || value === null || value === undefined) {
      cleaned[k] = null;
    } else if (typeof value === 'string') {
      cleaned[k] = value.trim();
    } else {
      cleaned[k] = value;
    }
  }
  return cleaned;
}

/**
 * Parse file based on extension (.csv or .xlsx)
 * @param {string} filePath - Path to the file
 * @returns {Promise<Array<Object>>}
 */
async function parseFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.csv') {
    return parseCSV(filePath);
  }
  if (ext === '.xlsx' || ext === '.xls') {
    return parseXLSX(filePath);
  }
  throw new Error('Unsupported file format. Use .csv or .xlsx');
}

module.exports = { parseFile, parseCSV, parseXLSX };
