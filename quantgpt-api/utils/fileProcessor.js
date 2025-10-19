import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import csvParser from 'csv-parser';
import { createReadStream } from 'fs';

/**
 * Process uploaded files and extract text content
 * @param {string} filePath - Path to the uploaded file
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<string>} - Extracted text content
 */
export async function processFile(filePath, mimeType) {
  try {
    switch (mimeType) {
      case 'text/plain':
      case 'text/markdown':
        return await processTextFile(filePath);
      
      case 'application/pdf':
        return await processPdfFile(filePath);
      
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        return await processDocxFile(filePath);
      
      case 'text/csv':
        return await processCsvFile(filePath);
      
      case 'application/json':
        return await processJsonFile(filePath);
      
      default:
        // Try to read as text
        return await processTextFile(filePath);
    }
  } catch (error) {
    console.error('Error processing file:', error);
    throw new Error(`Failed to process file: ${error.message}`);
  }
}

/**
 * Process plain text files
 */
async function processTextFile(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  return content;
}

/**
 * Process PDF files
 */
async function processPdfFile(filePath) {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

/**
 * Process DOCX files
 */
async function processDocxFile(filePath) {
  const buffer = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

/**
 * Process CSV files
 */
async function processCsvFile(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (row) => rows.push(row))
      .on('end', () => {
        // Convert CSV data to readable text format
        const content = rows.map((row, index) => {
          const rowText = Object.entries(row)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');
          return `Row ${index + 1}: ${rowText}`;
        }).join('\n');
        
        resolve(content);
      })
      .on('error', reject);
  });
}

/**
 * Process JSON files
 */
async function processJsonFile(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  const jsonData = JSON.parse(content);
  return JSON.stringify(jsonData, null, 2);
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename) {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

/**
 * Validate file size
 */
export function validateFileSize(fileSize, maxSize = 10 * 1024 * 1024) {
  return fileSize <= maxSize;
}

