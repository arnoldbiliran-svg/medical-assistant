const express = require('express');
const { upload } = require('../middleware/upload');
const { analyzeDocument } = require('../services/claudeService');
const { buildReportPdf } = require('../services/pdfService');

const router = express.Router();

// POST /api/analyze
// multipart/form-data with one or more "images" files, optional "note" field.
// Returns JSON: { report: {...}, pdfBase64: "..." }
router.post('/analyze', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No image(s) uploaded. Use field name "images".' });
    }

    const images = req.files.map((f) => ({
      base64: f.buffer.toString('base64'),
      mediaType: f.mimetype,
    }));

    const report = await analyzeDocument(images, req.body.note);

    // Build the PDF in memory and return it as base64 alongside the JSON
    // report, so the mobile app can render in-app AND offer a PDF export
    // from the same response.
    const { PassThrough } = require('stream');
    const chunks = [];
    const stream = new PassThrough();
    stream.on('data', (chunk) => chunks.push(chunk));

    const pdfBase64 = await new Promise((resolve, reject) => {
      stream.on('end', () => resolve(Buffer.concat(chunks).toString('base64')));
      stream.on('error', reject);
      buildReportPdf(report, stream);
    });

    res.json({ report, pdfBase64 });
  } catch (err) {
    console.error('Analyze error:', err);
    res.status(500).json({ error: err.message || 'Analysis failed.' });
  }
});

module.exports = router;
