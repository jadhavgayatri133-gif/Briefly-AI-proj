# Briefly AI — Smart Project Requirement Analyzer

> **From vague requests to clear project briefs.**
>
> Round 1 • Round 2 • Round 3 Competition Project  
> **Team Innovex | SVIT, Nashik**

Briefly AI is an AI-powered Smart Project Requirement Analyzer that transforms vague, incomplete, and unstructured client requests into clear, structured, and actionable project briefs.

The platform helps developers, project managers, and teams understand client requirements, identify missing information, detect ambiguities and contradictions, communicate with clients, and prepare professional project documentation.

It combines rule-based Natural Language Processing, Google Gemini AI integration, multilingual analysis, collaborative review workflows, and project version management to improve the software requirement gathering process.

---

## 🌐 Live Application

| Resource | Link |
|---|---|
| Live Application | https://briefly-ai-clx0.onrender.com |
| GitHub Repository | https://github.com/shrutikaghadge40/Briefly-AI |

---

# ✨ Core Features

## 1. AI-Powered Requirement Analysis

- Converts unstructured client requests into structured project requirements.
- Identifies confirmed, unclear, missing, and excluded requirements.
- Detects ambiguous statements and incomplete information.
- Generates actionable project insights.
- Uses rule-based NLP with optional Gemini AI assistance.

## 2. Intelligent Requirement Classification

Requirements are organized into four categories:

- **Confirmed Requirements:** Clearly specified client requirements.
- **Unclear Requirements:** Ambiguous or incomplete statements.
- **Missing Requirements:** Important information not provided.
- **Excluded Requirements:** Features or requirements explicitly rejected by the client.

## 3. Requirement Readiness Assessment

- Evaluates project requirement completeness.
- Highlights unresolved questions.
- Identifies important missing information.
- Helps determine whether the project brief is ready to start.

## 4. Quote Lock

- Preserves original client statements.
- Helps verify confirmed requirements against source text.
- Supports negation and uncertainty awareness.
- Reduces incorrect interpretation of client requirements.

## 5. Client Questions & Answer Loop

- Generates clarification questions for unclear requirements.
- Allows client answers to be incorporated into project analysis.
- Supports iterative requirement clarification.
- Helps improve the completeness of the project brief.

## 6. Contradiction Detection

- Identifies conflicting requirement statements.
- Highlights inconsistencies in project scope.
- Helps prevent unresolved contradictions from being treated as confirmed requirements.

## 7. Professional Brief Editor

- Edit generated project briefs.
- Refine requirement descriptions.
- Organize project information.
- Save updated project briefs.

## 8. Dashboard & Project Management

- Centralized dashboard.
- Project analytics and readiness information.
- Search and access saved projects.
- Manage project analysis and documentation.

## 9. Gemini AI Second Reader

- Provides an additional AI-based review.
- Helps verify requirement analysis.
- Identifies potentially unsupported or incorrect interpretations.
- Complements the rule-based analysis engine.

## 10. AI Project Assistant

- Provides AI-assisted project guidance.
- Helps users understand project requirements.
- Supports requirement clarification and project planning.

## 11. PDF Export

- Export project briefs and analysis results.
- Generate shareable project documentation.

## 12. Modern User Interface

- Professional SaaS-style interface.
- Responsive layouts.
- Indigo, violet, and white visual theme.
- Dark mode.
- Multilingual interface.
- Improved navigation and usability.

---

# 🚀 Round 3 — Three Major Improvements

Round 2 focused on making Briefly AI more intelligent, collaborative, and reliable for real-world project requirement management.

## Improvement 1: Multilingual Client Request Analysis

Enhanced requirement analysis for multilingual client communication.

**Key Capabilities:**
- Supports English, Hindi, Hinglish, and Marathi.
- Analyzes client requests written in different languages.
- Uses rule-based NLP for requirement classification.
- Preserves original-script client quotes.
- Identifies Confirmed, Unclear, Missing, and Excluded requirements.
- Improves language-aware requirement interpretation.

## Improvement 2: Shared Project Review & Client Approval System

Introduced a collaborative project review and approval workflow.

**Key Capabilities:**
- Shared project review.
- Reviewer comments and correction suggestions.
- Collaborative feedback workflow.
- Client approval process.
- Client change-request workflow.
- Helps maintain communication between project teams and clients.

## Improvement 3: Project Brief Version History

Introduced version tracking for project briefs.

**Key Capabilities:**
- Maintains project brief versions.
- Tracks changes between versions.
- Compares Added, Removed, and Modified requirements.
- Allows users to review previous versions.
- Supports restoring an earlier project version.

---

# 🚀 Round 3 — Extra Major Improvement Areas

Round 3 focused on completing and integrating the Round 2 improvements, improving application reliability, and preparing Briefly AI for a more professional real-world experience.

## Improvement 1: Feature Completion & Integration

- Completed and integrated the three major Round 2 improvements.
- Improved existing requirement analysis workflows.
- Completed pending project features.
- Improved integration between analysis, collaboration, approval, and version history.
- Refined project workflows and feature consistency.

## Improvement 2: Reliability & Error Handling

- Improved backend error handling.
- Improved database connectivity and application stability.
- Refined API and application error responses.
- Addressed bugs discovered during development and testing.
- Improved reliability across important project workflows.

## Improvement 3: UI/UX, Testing & Documentation

**UI/UX Improvements**
- Improved professional interface and responsive layouts.
- Refined landing page, dashboard, and application navigation.
- Improved multilingual interface integration.
- Enhanced overall user experience.

**End-to-End Testing**
- Tested important application workflows.
- Performed bug fixes and regression checks.
- Improved automated test coverage using Jest and Supertest.
- Verified important frontend and backend integrations.

**Documentation**
- Updated project README.
- Documented installation and configuration.
- Added technology stack and architecture information.
- Improved setup and project documentation.

---

# 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive UI |
| JavaScript | Frontend functionality and NLP |
| Node.js | Backend runtime |
| Express.js | Backend framework and REST APIs |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| Google Gemini API | AI-assisted analysis |
| JWT | Authentication |
| Jest | Automated testing |
| Supertest | API testing |
| Render | Cloud deployment |
| Git & GitHub | Version control |

---

# 🏗️ System Architecture

```text
                  USER
                    |
                    v
            BRIEFLY AI FRONTEND
             HTML / CSS / JS
                    |
                    v
             EXPRESS.JS SERVER
                    |
          +---------+----------+
          |                    |
          v                    v
    RULE-BASED NLP         GEMINI AI
      ANALYSIS             SECOND READER
          |                    |
          +---------+----------+
                    |
                    v
            REQUIREMENT ENGINE
                    |
                    v
        STRUCTURED REQUIREMENTS
                    |
       +------------+------------+
       |            |            |
       v            v            v
   CONFIRMED     UNCLEAR      MISSING
   REQUIREMENTS  REQUIREMENTS REQUIREMENTS
       |            |
       v            v
   BRIEF EDITOR  CLIENT ANSWER LOOP
       |
       v
  PROJECT MANAGEMENT
       |
       +-------------------------+
       |            |            |
       v            v            v
  COLLABORATION  APPROVAL   VERSION HISTORY
       |
       v
   MONGODB ATLAS
```

---

# 📁 Project Structure

```text
Briefly-AI/
│
├── client/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── app.js
│       ├── i18n.js
│       ├── results.js
│       └── ...
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   └── server.js
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

*This is a high-level structure. Refer to the repository for the complete current file structure.*

---

# ⚙️ Installation & Setup

## Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Google Gemini API key (for Gemini-powered features)

## 1. Clone the Repository

```bash
git clone https://github.com/shrutikaghadge40/Briefly-AI.git
```

## 2. Navigate to the Project

```bash
cd Briefly-AI
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5000
```

Replace placeholder values with your own configuration.

**Security Note:** Never upload `.env`, database credentials, API keys, or JWT secrets to GitHub.

## 5. Start the Application

```bash
npm start
```

Open the application:

```text
http://localhost:5000
```

---

# 🧪 Testing

Briefly AI uses Jest and Supertest for automated testing.

Run the test suite:

```bash
npm test
```

Check server syntax:

```bash
node --check server/server.js
```

Testing covers important backend functionality and application workflows. Refer to the latest test execution for the current passing test count.

---

# 🚀 Deployment

Briefly AI is deployed using Render with MongoDB Atlas as its cloud database.

| Configuration | Value |
|---|---|
| Hosting Platform | Render |
| Runtime | Node.js |
| Branch | main |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API |

**Live URL:**  
https://briefly-ai-clx0.onrender.com

**Health Check:**  
https://briefly-ai-clx0.onrender.com/api/health

Required environment variables must be configured in Render's Environment settings.

---

# 🔐 Security & Data Management

- Environment-based configuration.
- JWT-based authentication.
- Password hashing.
- Protected backend routes.
- Database-backed project persistence.
- Server-side validation.
- Sensitive configuration kept outside source control.

---

# 🎯 Problem Statement

In software development, clients often describe their requirements in vague, incomplete, or unstructured ways.

This can lead to:
- Misunderstandings between clients and developers.
- Missing or conflicting requirements.
- Repeated clarification discussions.
- Incorrect project estimates.
- Scope changes and development delays.

Briefly AI addresses these challenges by transforming unclear client requests into structured requirements, identifying missing information, supporting clarification workflows, and generating professional project briefs.

---

# 💡 Project Objectives

- Simplify software requirement gathering.
- Improve communication between clients and developers.
- Identify missing and ambiguous requirements.
- Support multilingual client communication.
- Detect contradictions in project requirements.
- Improve project readiness assessment.
- Enable collaborative review and approval.
- Maintain project brief version history.
- Generate structured and professional documentation.

---

# 🔮 Future Scope

- Support for additional regional and international languages.
- More advanced AI-based requirement recommendations.
- Enhanced real-time collaboration.
- Advanced analytics and reporting.
- Additional document export formats.
- Further improvements in automated requirement verification.

---

# 👥 Team Innovex

**Project:** Briefly AI — Smart Project Requirement Analyzer  
**Institution:** SVIT, Sinnar, Nashik  
**Competition:** Round 1, Round 2 & Round 3

---

# 📌 Important Links

- **Live Application:** https://briefly-ai-clx0.onrender.com
- **GitHub Repository:** https://github.com/shrutikaghadge40/Briefly-AI

---

<p align="center">
  <b>Briefly AI — From Vague Requests to Clear Project Briefs.</b>
  <br><br>
  Built with ❤️ by Team Innovex
  <br>
  SVIT,Sinner
</p>
