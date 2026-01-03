require('dotenv').config();
const functions = require('firebase-functions');
const express = require('express');
const multer = require('multer');
const {
    GoogleGenerativeAI,
    HarmCategory,
    HarmBlockThreshold
} = require('@google/generative-ai');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Converts a local file to a GoogleGenerativeAI.Part object.
function fileToGenerativePart(path, mimeType) {
    return {
        inlineData: {
            data: Buffer.from(fs.readFileSync(path)).toString('base64'),
            mimeType
        },
    };
}

app.use(express.static('public'));

app.get('/api/get-gemini-key', (req, res) => {
  res.json({ apiKey: process.env.GEMINI_API_KEY });
});

app.post('/api/extract-text', upload.single('image'), async (req, res) => {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_API_KEY') {
        return res.status(500).json({ error: 'The GEMINI_API_KEY environment variable is not set. Please set it in the ocr2/.env file.' });
    }

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });
        const prompt = 'Extract text from this image.';
        const imagePart = fileToGenerativePart(req.file.path, req.file.mimetype);

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();
        
        res.json({ text });
    } catch (error) { 
        console.error('Error:', error);
        res.status(500).json({ error: 'Error extracting text.' });
    } finally {
      if (req.file && req.file.path) {
        fs.unlinkSync(req.file.path); // Clean up the uploaded file
      }
    }
});

exports.app = functions.https.onRequest(app);
