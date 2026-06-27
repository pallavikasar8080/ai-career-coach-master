# AI Career Coach

A standalone suite of AI-powered career services specifically designed to assist you in bridging skill gaps, analyzing current vs. potential new careers, and identifying precise resume improvements to elevate your professional trajectory. Built with robust modern full-stack web technologies and leveraging the Google Gemini model.

## 🚀 Key Services & Features

1. **Skill Gap Analyzer**
   - Provide your current skills and target role. The AI will cross-reference your profile and pinpoint exactly which skills you lack.
   - Provides a step-by-step learning path to acquire those missing skills quickly.

2. **Career Comparator**
   - Stuck between two career choices? Enter your two potential career paths and your current background.
   - Generate an AI-driven comparison highlighting the pros, cons, salary expectations, and day-to-day lifecycle of both careers tailored to your situation.

3. **Resume Upskill Analyzer**
   - Bring in your current resume or a brief set of your professional highlights.
   - The AI identifies weak points and gives actionable suggestions (such as certifications, phrasing modifications, or new project ideas) to make your resume top tier.

4. **Dashboard & History Logging**
   - All your interactions and AI reports are seamlessly tracked and securely saved into a local fast-access database.
   - You can look back at past analyses entirely from the historical dashboard interface.

## 💻 Tech Stack

- **Client**: React 19 + Vite, styled via Tailwind CSS (using fluid glassmorphic UI principles), and `react-markdown` for elegant AI-response rendering.
- **Server**: Bun runtime running Express.js for fast JSON-based REST APIs.
- **AI Integrations**: Vercel AI SDK (`ai`) paired with `@ai-sdk/google` (running Google Gemini Flash underneath) to produce smart and structured responses.
- **Database**: Local `bun:sqlite` engine configured in WAL mode, ensuring blazing fast reads for your report dashboards.

## 🛠️ Setup and Installation

### Prerequisites
- Node.js & npm
- Bun 
- A valid Google Gemini API Key

### Getting Started

1. Clone or navigate into the repository:
   ```bash
   cd ai-career-coach
   ```

2. Install dependencies for the root, frontend, and backend packages:
   ```bash
   npm run install:all
   ```

3. Setup your environment variable:
   Create an `.env` file in the `server/` directory:
   ```bash
   cd server
   # Create a file named .env and paste your API key inside:
   ```
   *`.env` contents*:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```

## 🎯 Running the App

### Development Mode

Run both the server and client concurrently from the root directory:

```bash
npm run dev
```

- **Frontend Application**: Connects to `http://localhost:5173`
- **Backend API Server**: Runs on `http://localhost:3001`

### Production Built Mode

```bash
npm run build
npm start
```
This builds your React project into `client/dist` and spins up the Express server. The server automatically routes frontend requests, delivering a solid production-ready experience.

## 📂 Project Structure Snapshot

```text
ai-career-coach/
├── client/
│   ├── src/                 # React UI for Dashboard and Services
│   ├── index.html           # Tailwind setup and entry point
│   ├── package.json
│   └── vite.config.ts       
├── server/
│   ├── src/                 
│   │   ├── index.ts         # Main Express proxy and static server
│   │   ├── db.ts            # bun:sqlite schema for storing historical runs
│   │   └── routes/          # API endpoints for Gemini integration
│   ├── .env                 # Secret Keys
│   ├── package.json
│   └── tsconfig.json
├── ai-career-coach.db       # Local SQLite Database 
├── package.json             # Root monorepo workspace controls
└── README.md                # Project documentation
```

Enjoy finding your perfect career path!
