# Briefly AI — Smart Project Requirement Analyzer

> **From vague requests to clear project briefs.**  
> Round 2 Competition Project • **Team Innovex** • **SVIT, Sinnar, Nashik**

Briefly AI transforms vague, informal client project requests (from chat or email) into structured, editable, quote-verified project briefs. It is designed for freelancers, small development teams, designers, and student teams who want clarity before starting a project.

**Live Application:** https://briefly-ai-rtc9.onrender.com

**GitHub Repository:** https://github.com/shrutikaghadge40/Briefly-AI

---

## 1. Problem Statement

Clients often send incomplete requests such as:

> "Build a modern website quickly. We will send the photos."

This hides critical unknowns:

- Required pages and screens
- Essential features vs. exclusions
- Meaning of vague terms (`modern`, `quickly`, `simple`, `ASAP`, etc.)
- Exact deadline and budget
- Responsibilities and completion criteria

Briefly AI separates information into:

1. **Confirmed** — Explicit details supported by exact verbatim source quotes.
2. **Unclear** — Vague, subjective, or tentative details requiring clarification.
3. **Missing** — Important details the client has not provided.
4. **Excluded** — Features or requirements explicitly negated by the client.

**Core Principle:** Never invent requirements.

---

## 2. Key Features & Signature Improvements

### Signature Improvement 1: Quote Lock with Negation Awareness

- Every `Confirmed` requirement must match an exact verbatim quote in either the **Original Request** or a verified **Client Answer**.
- Detects negation and exclusion phrasing.
- Detects uncertainty and deferral and classifies such requirements as `Unclear`.
- Failed quote verification can never result in `Confirmed`.

### Signature Improvement 2: Persistent Client Answer Loop

- Users can submit, edit, and delete client answers saved in MongoDB.
- Original client requests remain immutable and are never overwritten.
- Client answers are treated as separate sources labeled `Client Answer`.
- Updating answers automatically recalculates requirements, contradictions, readiness status, and the project brief while preserving manual edits.

### Signature Improvement 3: Ready-to-Start Check & Contradiction Detection

- Calculates real counts for Confirmed, Unclear, Missing, and Excluded items.
- Flags contradictions in requirements, features, and budget.
- Never displays `Ready to Start` when critical details remain unresolved or contradictions exist.

### Additional Application Features

- Responsive SaaS landing page, sidebar workspace dashboard, and Dark Mode toggle.
- Multilingual interface supporting **English**, **Hindi**, **Hinglish**, and **Marathi** with instant switching and draft preservation.
- Dashboard search and readiness-status filtering across saved projects.
- Request Analyzer with character counter, validation, and example presets.
- Source-highlighted Analysis Results with classification filter pills.
- Editable 10-section Project Brief Editor with required-field validation and unsaved-changes protection.
- Prioritized Client Questions (High / Medium / Low) with copy, edit, custom add, and answer loop.
- Google Gemini-powered Second Reader and AI Project Assistant with automatic rule-based fallback.
- Shared Project Review: add/remove team reviewers, post comments/suggestions, accept/reject suggestions, and generate 7-day public Client Approval links.
- Project Brief Version History: automatic version snapshots, side-by-side requirement & field diff comparison, and version restore.
- Dedicated A4 Print / PDF Brief Sheet export.
- JWT and bcrypt-based user authentication with session-expiry handling.

### Dashboard & Analytics

- Dedicated workspace dashboard.
- Total Projects statistics.
- Ready Projects statistics.
- In Progress Projects statistics.
- Not Ready Projects statistics.
- MongoDB-backed project statistics.
- Dashboard updates based on saved project data.

### PDF Export

- Export analysis results using the browser's native Print functionality.
- Print-friendly A4 layout.
- Save analysis results as PDF through the browser's Print → Save as PDF option.

### Security & Reliability

- JWT-based authentication.
- Password hashing using bcrypt.
- Project ownership enforcement.
- API rate limiting.
- Helmet security headers.
- Request validation and size limits.
- XSS-safe rendering of user-provided content.
- Centralized error handling and privacy-conscious logging.

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose ODM |
| Primary Analysis | Modular JavaScript Rule Engine |
| AI Integration | Google Gemini API (`@google/genai`) |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Jest, Supertest |
| Deployment | Render |

---

## 4. Project Structure

```text
Briefly-AI/
├── client/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── i18n.js
│       ├── analyzer.js
│       ├── results.js
│       ├── editor.js
│       ├── questions.js
│       ├── client-review.js
│       └── app.js
├── server/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── ProjectVersion.js
│   │   ├── ClientAnswer.js
│   │   └── AnalysisHistory.js
│   ├── routes/
│   │   ├── healthRoutes.js
│   │   ├── authRoutes.js
│   │   ├── analysisRoutes.js
│   │   └── projectRoutes.js
│   ├── controllers/
│   │   ├── healthController.js
│   │   ├── authController.js
│   │   ├── analysisController.js
│   │   ├── collaborationController.js
│   │   └── projectController.js
│   ├── services/
│   │   ├── analysisService.js
│   │   ├── collaborationService.js
│   │   ├── geminiService.js
│   │   └── projectService.js
│   ├── engine/
│   │   ├── ruleEngine.js
│   │   ├── quoteVerifier.js
│   │   └── readinessChecker.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── validator.js
│   ├── utils/
│   │   ├── logger.js
│   │   └── textUtils.js
│   └── tests/
│       ├── api.test.js
│       ├── collaborationAndVersion.test.js
│       ├── geminiService.test.js
│       ├── models.test.js
│       ├── quoteVerifier.test.js
│       ├── readinessChecker.test.js
│       └── ruleEngine.test.js
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

---

## 5. Database Schema Overview

- **Users:** `name`, `email` (unique indexed), `passwordHash`, timestamps.
- **Projects:** `userId`, `projectTitle`, `originalRequest`, `projectOverview`, `confirmedRequirements`, `unclearRequirements`, `missingRequirements`, `excludedRequirements`, `deliverables`, `brief`, `questions`, `readinessStatus`, `contradictions`, `vagueTerms`, `consentAccepted`, `analysisVersion`, timestamps.
- **ClientAnswers:** `projectId`, `userId`, `questionId`, `answerText`, `sourceType`, timestamps.
- **AnalysisHistory:** `projectId`, `analysisVersion`, `trigger`, `analysisResults`, timestamps.

---

## 6. REST API Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Server and service health status |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Sign in and receive JWT |
| GET | `/api/auth/me` | Bearer JWT | Get current signed-in user |
| POST | `/api/analyze` | Public | Run rule-based analysis and Quote Lock |
| POST | `/api/ai-review` | Public | Run optional Gemini Second Reader |
| POST | `/api/projects` | Bearer JWT | Save a new project |
| GET | `/api/projects` | Bearer JWT | List user's projects and dashboard statistics |
| GET | `/api/projects/analytics` | Bearer JWT | Fetch project analytics, trends, and activity |
| GET | `/api/projects/:id` | Bearer JWT | Fetch a project, answers, and history |
| PUT | `/api/projects/:id` | Bearer JWT | Update project information or re-analyze |
| DELETE | `/api/projects/:id` | Bearer JWT | Delete a project and related records |
| POST | `/api/projects/:id/assistant` | Bearer JWT | Run AI Project Assistant on a saved project |
| POST | `/api/projects/:id/answers` | Bearer JWT | Add a client answer |
| PUT | `/api/projects/:id/answers/:answerId` | Bearer JWT | Edit a client answer |
| DELETE | `/api/projects/:id/answers/:answerId` | Bearer JWT | Delete a client answer |
| GET | `/api/projects/:id/versions` | Bearer JWT | List saved project brief versions |
| GET | `/api/projects/:id/versions/compare` | Bearer JWT | Compare two project versions (`?from=&to=`) |
| POST | `/api/projects/:id/versions/:versionNumber/restore` | Bearer JWT | Restore a previous project brief version |
| POST | `/api/projects/:id/collaborators` | Bearer JWT | Add a registered team reviewer by email |
| GET | `/api/projects/:id/collaborators` | Bearer JWT | List project collaborators |
| DELETE | `/api/projects/:id/collaborators/:userId` | Bearer JWT | Remove a team reviewer |
| GET | `/api/projects/:id/shared` | Bearer JWT | View shared project summary (owner or reviewer) |
| GET | `/api/projects/:id/reviews` | Bearer JWT | List review comments and suggestions |
| POST | `/api/projects/:id/reviews` | Bearer JWT | Add a review comment or suggestion |
| PATCH | `/api/projects/:id/reviews/:commentId` | Bearer JWT | Accept, reject, or reopen a review comment |
| POST | `/api/projects/:id/client-review-link` | Bearer JWT | Generate a 7-day public client approval link |
| GET | `/api/client-review/:token` | Public | Fetch project brief for client review |
| POST | `/api/client-review/:token/decision` | Public | Submit client approval or change request |

### Request & Response Examples

**`POST /api/analyze`** (supports English, Hindi, Hinglish, and Marathi requests):

```json
{
  "requestText": "Hume ek portfolio website banwani hai. Contact form chahiye. Payment nahi chahiye."
}
```

Response (`200 OK`):

```json
{
  "success": true,
  "analysis": {
    "requestLanguage": "hinglish",
    "projectTitle": "Portfolio website",
    "confirmedRequirements": [
      { "topic": "Project Type", "extractedInfo": "Portfolio website", "classification": "Confirmed" },
      { "topic": "Features", "extractedInfo": "Contact form", "classification": "Confirmed" }
    ],
    "excludedRequirements": [
      { "topic": "Features", "extractedInfo": "Payment integration", "classification": "Excluded" }
    ],
    "readinessStatus": { "status": "Needs Clarification", "score": 35 }
  }
}
```

**`POST /api/projects/:id/client-review-link`** (Bearer JWT, Owner only):

```json
{
  "clientEmail": "client@example.com"
}
```

Response (`201 Created`):

```json
{
  "success": true,
  "message": "Client review link created.",
  "reviewUrl": "http://localhost:5000/?clientReview=<64-char-token>"
}
```

---

## 7. Local Setup & Installation

### Prerequisites

- Node.js `>= 18.0.0`
- npm
- MongoDB Atlas account
- Google AI Studio Gemini API key (optional)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/shrutikaghadge40/Briefly-AI.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Briefly-AI
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file using `.env.example` as a reference.

   ```bash
   cp .env.example .env
   ```

5. Configure your environment variables:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=your_mongodb_connection_string
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   JWT_SECRET=your_strong_random_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5000
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

   Or run the production server:

   ```bash
   npm start
   ```

7. Open your browser:

   ```text
   http://localhost:5000
   ```

### MongoDB Atlas Setup

1. Create a MongoDB Atlas account.
2. Create a database cluster and database user.
3. Configure Network Access to allow your development IP.
4. For Render, allow the outbound IP ranges listed in your Render service's Connect section.
5. Add your MongoDB connection string to `MONGODB_URI`.

### Gemini API Setup

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Generate a Gemini API key.
3. Add it to `GEMINI_API_KEY` in your backend environment.
4. Keep the API key private and never expose it in frontend code or GitHub.

If Gemini is not configured or temporarily unavailable, the application can use its rule-based analysis functionality.

---

## 8. Running Tests

Run the complete test suite:

```bash
npm test
```

### Verified Test Results

**Latest verified result:**

- Test Suites: 7 passed
- Tests: 43 passed
- Snapshots: 0
- Result: All tests passed successfully.

### Testing Coverage

- Requirement classification.
- Vague-term detection.
- Missing requirement detection.
- Negation and exclusion detection.
- Uncertainty and deferral detection.
- Exact quote verification.
- Contradiction detection.
- Readiness status validation.
- Gemini Second Reader parsing and fallback.
- Mongoose schema validation.
- Express API endpoints and validation errors.

---

## 9. Deployment on Render

Briefly AI is deployed using Render and MongoDB Atlas.

**Live Application:** https://briefly-ai-rtc9.onrender.com

### Deployment Configuration

- Hosting Platform: Render
- Runtime: Node.js
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check: `/api/health`
- Database: MongoDB Atlas
- AI Integration: Google Gemini API

### Required Environment Variables

Configure these variables in the Render dashboard:

- `MONGODB_URI`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `JWT_SECRET`
- `CLIENT_URL`
- `NODE_ENV`

Never commit `.env` files, database credentials, JWT secrets, or API keys to GitHub.

---

## 10. Privacy & Security

- Password hashing using `bcryptjs`.
- JWT authentication with project ownership checks.
- Helmet security headers and Content Security Policy.
- Request body size limits (`256kb`).
- API rate limiting using `express-rate-limit`.
- XSS-safe HTML escaping for user-provided content.
- Privacy-conscious logging that avoids exposing sensitive data.
- Explicit user consent before saving client requests.
- Permanent delete functionality for projects and associated records.
- Backend-only storage of Gemini API credentials.

---

## 11. Limitations

- The rule-based engine uses deterministic patterns and context windows; highly nuanced domain-specific phrasing may require human review or the optional Gemini Second Reader.
- Multi-clause sarcasm and indirect contradictions across long paragraphs may be classified conservatively.
- Persistent project saving and the Client Answer Loop require a configured MongoDB connection.
- Gemini-powered features require a valid API key and available API service.
- The free Render instance may spin down after inactivity, causing delays on the first request.

---

## 12. Common Errors & Troubleshooting

- **MongoDB connection failed (`ECONNREFUSED` or `503 Database is not connected`)**: Ensure `MONGODB_URI` is set in `.env` and your current IP address is whitelisted in MongoDB Atlas Network Access.
- **Gemini AI fallback active**: Verify `GEMINI_API_KEY` is configured in `.env`. The rule-based analyzer and Quote Lock continue working even without Gemini.
- **401 Unauthorized / Session Expired**: Sign in again to refresh your Bearer JWT token.
- **CORS error in production**: Add your frontend origin to `CLIENT_URL` in `.env` (comma-separated for multiple origins).

---

## 13. Team Innovex

**College:** SVIT, Sinnar, Nashik

- **Shrutika Ghadge** — Team Leader & Backend Developer
- **Gayatri Jadhav** — Frontend Developer
- **Rabjeet Kaur Digwa** — AI Integration Developer
- **Rajeshwari Kokane** — Research & Documentation

---

## Project Links

- **Live Website:** https://briefly-ai-rtc9.onrender.com
- **GitHub Repository:** https://github.com/shrutikaghadge40/Briefly-AI
- **Latest Source Code:** https://github.com/shrutikaghadge40/Briefly-AI/tree/feature/advanced-briefly-ai

---

**Briefly AI — Turning vague ideas into clear, actionable project requirements.**