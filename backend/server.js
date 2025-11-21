const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

app.post('/check', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    let rules = req.body.rules;
    if (typeof rules === 'string') {
      rules = JSON.parse(rules);
    }
    if (!rules || !Array.isArray(rules) || rules.length !== 3) {
      return res.status(400).json({ error: 'Exactly 3 rules must be provided' });
    }

    // Extract text from PDF
    const dataBuffer = require('fs').readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    const pages = data.text;

    const results = [];

    for (const rule of rules) {
      const prompt = `Given the following PDF text with page numbers:\n\n${pages}\n\nCheck if the rule "${rule}" is satisfied.\n\nReturn a JSON object with the following keys:\n- status: "pass" or "fail"\n- evidence: a sentence from the text that supports the decision, including the page number\n- reasoning: short reasoning for the decision\n- confidence: a number from 0 to 100\n\nDo not include any other text. Only the JSON object.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      try {
        const parsed = JSON.parse(text);
        results.push({
          rule,
          status: parsed.status,
          evidence: parsed.evidence,
          reasoning: parsed.reasoning,
          confidence: parsed.confidence
        });
      } catch (parseError) {
        // If parsing fails, try to extract JSON
        const jsonMatch = text.match(/\{.*\}/s);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          results.push({
            rule,
            status: parsed.status,
            evidence: parsed.evidence,
            reasoning: parsed.reasoning,
            confidence: parsed.confidence
          });
        } else {
          results.push({
            rule,
            status: 'fail',
            evidence: 'Unable to parse response',
            reasoning: 'LLM response error',
            confidence: 0
          });
        }
      }
    }

    // Clean up uploaded file
    require('fs').unlinkSync(req.file.path);

    res.json({ results });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});