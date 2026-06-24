# Student Skill Portfolio Hub

A modern, production-ready, full-stack web application designed for students to manage their academic projects, verified certifications, skill badges, and milestones. The platform automatically generates ATS-compliant resumes, provides recruiter-facing public portfolios, and integrates AI assistance (via Google Gemini API with smart simulated local fallbacks).

---

## Key Features

1. **Secure Authentication**: Registration and Login using JWT tokens, secure cookie-less client state, and bcrypt password hashing.
2. **Dynamic Dashboard Metrics**: Real-time stats summaries and beautiful charts showing Skill proficiencies, Project technologies, and Certificate categories.
3. **MERN CRUD Panels**:
   - **Projects**: Screenshot upload, tags, links, and AI text generators.
   - **Certificates**: Document upload (images/PDF), credential ID registration, category filtering.
   - **Achievements**: Tracker for competitive coding, internships, and hackathons.
   - **Skills**: Badging system (Beginner, Intermediate, Advanced) and AI gap analysis.
4. **AI-Assisted Features**:
   - **AI Project Description Generator**: Drafts impact-focused summaries based on project titles and tags.
   - **AI Skill Gap Analyzer**: Compares student stacks against target career tracks.
   - **AI Resume Suggestions**: Coach reviewing profile completeness and providing bulleted tips.
5. **Resume Generator**: Choice of template layout (Classic, Modern, Creative), HTML on-screen layout print, and an instantly streaming backend PDFKit A4 file downloader.
6. **Recruiter Portfolio**: A public landing page at `/portfolio/:username` showing student showcases without requiring login.

---

## Directory Structure

```text
student-portfolio-hub/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Layouts (Sidebar, Header, ProtectedRoute)
│   │   ├── context/        # State Providers (Auth, Theme)
│   │   ├── pages/          # Auth & Dashboard Panels
│   │   ├── App.jsx         # Routes mappings
│   │   ├── index.css       # Tailwind CSS v4 entry
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js      # Dev Server Proxy configurations
│
└── server/                 # Express.js Backend
    ├── config/             # DB Connection Configs
    ├── middleware/         # JWT Auth Verification
    ├── models/             # Mongoose Schemas (User, Project, Skill, etc.)
    ├── routes/             # REST API Handlers (Auth, Projects, PDF, AI)
    ├── utils/              # File uploads, completion math, AI fallbacks
    ├── package.json
    └── index.js            # Server entry point
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas connection string)

### Step 1: Environment Configuration
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student_portfolio
JWT_SECRET=supersecretportfoliohubkey12345

# Optional: Cloudinary credentials for media upload
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Gemini API Key for real generative AI
GEMINI_API_KEY=your_google_gemini_api_key
```

> [!NOTE]
> **Robust Out-of-the-Box Fallbacks**
> If `CLOUDINARY_*` keys are missing, files upload securely to a local server folder (`server/uploads/`) and serve statically. If `GEMINI_API_KEY` is omitted, the application uses local natural language rules to simulate AI recommendations and gap analyses, ensuring 100% functionality out-of-the-box.

---

### Step 2: Installation and Development Running

1. **Start the Backend Server**:
   ```bash
   cd server
   npm install
   npm run dev
   ```
   The backend will run on [http://localhost:5000](http://localhost:5000).

2. **Start the Frontend Client**:
   Open a separate terminal window:
   ```bash
   cd client
   npm install --legacy-peer-deps
   npm run dev
   ```
   The React client will run on [http://localhost:3000](http://localhost:3000).

---

## Deployment & Production Build

To build the React application for production deployment, run:
```bash
cd client
npm run build
```
This compiles assets into `client/dist/`. The backend server `server/index.js` is already coded to statically serve these compiled assets in `production` mode:
```bash
cd server
cross-env NODE_ENV=production node index.js
```
The entire full-stack app will serve from the single Express port `5000`.
