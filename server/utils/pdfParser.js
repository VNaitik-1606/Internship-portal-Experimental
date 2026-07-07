const pdfParse = require('pdf-parse');

/**
 * Extracts plain text content from a PDF buffer (e.g. an uploaded resume).
 * @param {Buffer} buffer
 * @returns {Promise<string>}
 */
const extractTextFromPDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return (data.text || '').replace(/\s+/g, ' ').trim();
  } catch (error) {
    console.error('PDF parsing failed:', error.message);
    return '';
  }
};

module.exports = { extractTextFromPDF };
