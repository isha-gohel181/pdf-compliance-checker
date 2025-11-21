# PDF Reader App

A simple web app that checks PDFs using LLM logic with Gemini API.

## Features

- Upload a PDF (2-10 pages)
- Enter 3 rules to check
- App checks the PDF using LLM and returns PASS/FAIL with evidence, reasoning, and confidence

## Setup

### Backend

1. Navigate to `backend/` directory
2. Install dependencies: `npm install`
3. Create a `.env` file and add your Gemini API key: `GEMINI_API_KEY=your_key_here`
4. Start the server: `npm start`

### Frontend

1. Navigate to `frontend/` directory
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`

## Usage

1. Open the frontend in browser (usually http://localhost:5173)
2. Upload a PDF
3. Enter 3 rules
4. Click "Check Document"
5. View the results in the table

## Technologies

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express, Gemini API, pdf-parse