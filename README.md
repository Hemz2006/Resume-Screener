# ResumeScreen

AI-powered resume screening tool built with the MERN stack. Upload a batch of resumes, define a job description, and get a ranked shortlist with match scores, skill gap analysis, and a printable comparison report.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [NLP Architecture](#nlp-architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Running the App](#running-the-app)
- [How to Use](#how-to-use)
- [API Reference](#api-reference)
- [Database Collections](#database-collections)
- [Checking MongoDB Entries](#checking-mongodb-entries)
- [Environment Variables](#environment-variables)

---

## Overview

ResumeScreen is a recruitment tool for web workshop (Project 23). Recruiters define a job posting with required skills and experience level, upload a batch of PDF resumes, and receive a ranked shortlist. Each candidate is scored using a two-pass NLP pipeline and the results are stored in MongoDB. Recruiters can leave feedback per candidate and generate a full HTML comparison report.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Database | **MongoDB + Mongoose** | Stores job postings, parsed resume data, and NLP scoring records |
| Backend | **Express.js** | REST API — resume upload, NLP proxy, ranking endpoints |
| Frontend | **React JS** | Job creation form, batch upload UI, ranked candidate list |
| Runtime | **Node.js + pdf-parse** | PDF text extraction; OpenAI API for NLP scoring |
| Reports | **EJS** | Server-rendered candidate comparison report pages (JSP equivalent in Node.js) |

> **Note on JSP:** JSP is Java-specific and cannot run in a Node.js environment. EJS (Embedded JavaScript Templates) serves the identical role — server-side HTML rendering injected with live MongoDB data — and is the standard Node.js equivalent.

---

## NLP Architecture

The scoring pipeline mirrors the bi-encoder + cross-encoder architecture from the original Python project (`src/bi_encoder.py` + `src/cross_encoder_rerank.py`).

```
Pass 1 — Bi-Encoder  (bi_encoder.py analogue)
  Keyword and skill overlap scan between resume text and required skills.
  Approximates cosine similarity scoring.
  Weight: 30%

Pass 2 — Cross-Encoder  (cross_encoder_rerank.py analogue)
  GPT-4o jointly reads the full resume and job description and scores fit.
  Equivalent to the fine-tuned distilbert-base-uncased classifier in predict.py.
  Weight: 70%

Final Score = (0.30 × biEncoderScore + 0.70 × crossEncoderScore) × 100
```

Same weighting as `predict.py` in the original project. Each score is stored in the `scorerecords` collection for analytics.

**Grading scale:**

| Grade | Score |
|---|---|
| A | 85 – 100 |
| B | 70 – 84 |
| C | 55 – 69 |
| D | 40 – 54 |
| F | 0 – 39 |

---

## Project Structure

```
resume-screener/
│
├── server/                         # Express.js backend (Node.js)
│   ├── server.js                   # App entry point — mounts routes, EJS, CORS
│   ├── .env.example                # Environment variable template
│   ├── package.json
│   │
│   ├── config/
│   │   └── db.js                   # MongoDB connection via Mongoose
│   │
│   ├── models/
│   │   ├── Job.js                  # Job postings schema
│   │   ├── Resume.js               # Parsed resume data + NLP scores
│   │   └── ScoreRecord.js          # Raw bi-encoder / cross-encoder scores
│   │
│   ├── routes/
│   │   ├── jobs.js                 # CRUD endpoints for job postings
│   │   ├── resumes.js              # Upload → pdf-parse → NLP score → MongoDB
│   │   └── reports.js              # EJS server-rendered report pages
│   │
│   ├── services/
│   │   └── nlpService.js           # Two-pass NLP scoring pipeline (OpenAI)
│   │
│   └── views/
│       └── comparison.ejs          # Comparison report template (JSP equivalent)
│
├── client/                         # React JS frontend
│   ├── package.json
│   └── src/
│       ├── index.js                # React entry point
│       ├── App.jsx                 # Root component + global styles + step routing
│       │
│       ├── components/
│       │   ├── JobForm.jsx         # Step 1 — job creation form
│       │   ├── UploadPage.jsx      # Step 2 — batch resume upload
│       │   └── ResultsPage.jsx     # Step 3 — ranked candidate list + feedback
│       │
│       └── services/
│           └── api.js              # Axios calls to Express backend
│
└── package.json                    # Root scripts
```

---

## Prerequisites

Make sure the following are installed before running the project:

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) (Community Edition)
- [MongoDB Compass](https://www.mongodb.com/products/compass) (optional, for viewing data)
- An [OpenAI API key](https://platform.openai.com/api-keys)

---

## Setup & Installation

### 1. Extract the project

Unzip `resume-screener.zip` and open the folder.

### 2. Install server dependencies

```bash
cd server
npm install
```

### 3. Install client dependencies

```bash
cd ../client
npm install
```

### 4. Configure environment variables

```bash
cd ../server
cp .env.example .env
```

Open `.env` and fill in your values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/resume-screener
OPENAI_API_KEY=sk-...your key here...
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

---

## Running the App

### Start MongoDB

```bash
mongod
```

### Terminal 1 — Start the server

```bash
cd server
npm run dev
```

Server runs at `http://localhost:5000`

### Terminal 2 — Start the React client

```bash
cd client
npm start
```

Client opens at `http://localhost:3000`

---

## How to Use

**Step 1 — Define the role**

Fill in the job title, description, required skills (comma-separated), and experience level. Click **Continue** — this saves the job to MongoDB.

**Step 2 — Upload resumes**

Drag and drop PDF or TXT resumes. Click **Screen candidates** — the server extracts text with `pdf-parse`, scores each resume through the NLP pipeline, and saves results to MongoDB.

**Step 3 — View ranked results**

Candidates are ranked by match score. Click any card to expand the full breakdown: matched skills, missing skills, experience estimate, AI summary, and gap analysis. Use the 👍 / 👎 feedback buttons — feedback is saved to MongoDB.

**Comparison report**

Click **Full Report** to open the server-rendered EJS report page in a new tab. This shows the full ranked table, grade distribution, and skill breakdown. It can be printed directly from the browser.

---

## API Reference

### Jobs

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/jobs` | List all job postings |
| `GET` | `/api/jobs/:id` | Get a single job |
| `POST` | `/api/jobs` | Create a new job posting |
| `DELETE` | `/api/jobs/:id` | Delete job and its resumes |

**POST `/api/jobs` body:**
```json
{
  "title": "Senior Frontend Engineer",
  "description": "Join our product team...",
  "skills": "React, TypeScript, CSS, Git",
  "experienceLevel": "Senior",
  "location": "Remote"
}
```

### Resumes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/resumes/job/:jobId` | Get ranked resumes for a job |
| `POST` | `/api/resumes/upload` | Upload PDFs, extract text, score, and save |
| `PATCH` | `/api/resumes/:id/feedback` | Save recruiter feedback |

**POST `/api/resumes/upload`** — multipart/form-data:
```
jobId   : <MongoDB job _id>
resumes : <one or more PDF/TXT files>
```

**PATCH `/api/resumes/:id/feedback` body:**
```json
{ "feedback": "positive" }
```
or
```json
{ "feedback": "negative" }
```

### Reports (EJS — server-rendered HTML)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/reports/comparison/:jobId` | Full candidate comparison report page |

---

## Database Collections

### `jobs`
```
_id, title, description, requiredSkills[], experienceLevel, location, createdAt, updatedAt
```

### `resumes`
```
_id, jobId, candidateName, originalFilename, extractedText,
score, grade, matchedSkills[], missingSkills[],
experienceYears, summary, gaps,
recruiterFeedback, feedbackNote,
createdAt, updatedAt
```

### `scorerecords`
```
_id, jobId, resumeId,
biEncoderScore, crossEncoderScore, finalScore, skillMatchRatio,
recruiterVerified, createdAt
```

---

## Checking MongoDB Entries

**Option 1 — MongoDB Compass (GUI)**

Download from [mongodb.com/products/compass](https://www.mongodb.com/products/compass), connect to:
```
mongodb://localhost:27017
```
Navigate to the `resume-screener` database to browse all three collections visually.

**Option 2 — mongosh (terminal)**

```bash
mongosh
```
```js
use resume-screener

db.jobs.find().pretty()
db.resumes.find().sort({ score: -1 }).pretty()
db.scorerecords.find().pretty()
```

**Option 3 — API endpoints**

```
GET http://localhost:5000/api/jobs
GET http://localhost:5000/api/resumes/job/<jobId>
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Express server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `OPENAI_API_KEY` | Your OpenAI API key (used for GPT-4o scoring) |
| `CLIENT_URL` | React app URL for CORS (default: http://localhost:3000) |
| `NODE_ENV` | `development` or `production` |
