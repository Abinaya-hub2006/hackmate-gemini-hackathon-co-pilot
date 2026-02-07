
# 🚀 HackMate - Gemini Hackathon Co-Pilot

HackMate is a pro-grade tool for hackathon teams, powered by Gemini 3. It helps you plan, split tasks, debug code, and generate winning pitches.

## 🛠️ Local Setup Instructions

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **VS Code** (Recommended)
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 2. Installation
Clone or download this folder, then open it in your terminal:

```bash
# Install dependencies
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Open `.env` and paste your API key:
`VITE_GEMINI_API_KEY=your_actual_key_here`

### 4. Running the Project
Start the development server:

```bash
npm run dev
```

The app will open automatically at `http://localhost:3000`.

## 📁 Project Structure
- `/components`: Individual feature pages (Planner, Debugger, etc.)
- `/services`: Gemini API integration logic
- `types.ts`: Shared TypeScript interfaces
- `index.tsx`: Main React entry point
- `App.tsx`: Navigation and layout logic

## ⚖️ Features
- **MVP Planner**: Generates a technical blueprint and roadmap.
- **Task Splitter**: Divides work based on team size.
- **Smart Debugger**: Explains errors and provides terminal commands.
- **Pitch Generator**: Creates READMEs and presentation scripts.
- **Judge Mode**: Get a score and feedback before you present!
