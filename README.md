# RuralCash AI

### AI-Driven Cash Flow Prediction & Risk Flagging System for Rural Micro Enterprises

RuralCash AI is a modern full-stack fintech platform designed specifically to empower Indian rural micro-merchants (kirana stores, agricultural retailers, weavers, and small traders). It automates cash flow forecasting for the next 6 months, tracks outstanding debt structures, identifies localized risk indexes (monsoons, wholesale inflations, loan EMI bounds), and delivers strategic actionable recommendations.

---

## 🚀 Visual Features

- **Fintech Bento-Grid Dashboard**: Clear, high-contrast, beautiful indicators for current balances, gross revenues, expenditures, and net margins.
- **Runway Forecast Visualizers**: Rich interactive charts powered by **Recharts** representing cash flow trajectories and outstanding loan amortization curves.
- **Multilingual UI Support**: Fully translated into **English**, **Hindi (हिंदी)**, and **Telugu (తెలుగు)** with one-click toggles.
- **AI Chatbot Helper**: A friendly, regional-banking advisor powered by the server-side **Gemini API** supporting conversational queries.
- **Spreadsheet CSV Importer**: Drag-and-drop parser allowing bulk loading of physical/digital cash books.
- **Export Registry Reports**: Print-ready PDF balance sheets and downloaded CSV ledgers suitable for rural credit officers or Mudra applications.

---

## 🛠️ Architecture Overview

The system is configured as a robust, production-ready, full-stack application.
- **Frontend**: Single-page application built on **React 19**, **Vite**, **Tailwind CSS 4**, and **Framer Motion**.
- **Backend**: **Express (TypeScript)** acting as a secure server-side proxy to protect API keys (Gemini, third-party indices) from client exposure, serving static files in production, and implementing simple JSON file-based database persistence.

---

## 📦 Getting Started Locally

### 1. Prerequisites
- **Node.js** (v18+)
- **npm** or **yarn**

### 2. Configure Secrets
Create a `.env` file at the root (or populate your environment variables) based on `.env.example`:
```env
GEMINI_API_KEY="your_google_gemini_api_key"
APP_URL="http://localhost:3000"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
Boot up the integrated TypeScript server and React/Vite asset bundle:
```bash
npm run dev
```
The application will run on **`http://localhost:3000`**.

### 5. Build for Production
To bundle the frontend assets and compile the server-side TypeScript entry point into a standalone executable:
```bash
npm run build
```
This produces:
- `dist/` containing optimized static files.
- `dist/server.cjs` containing the bundled, self-contained CommonJS backend server built with `esbuild`.

To launch the compiled server:
```bash
npm run start
```

---

## 🌍 Cloud Deployments (Vercel & Render)

For secondary public environments as requested in your specification:

### Frontend → Vercel
To deploy as a standard client-side SPA on Vercel:
1. Ensure the output directory is configured as `dist`.
2. Deploy directly via Vercel CLI or GitHub integration.

### Backend → Render
To deploy the backend on Render (or other container platforms):
1. Create a **Web Service** pointing to your repository.
2. Select **Node** as the runtime.
3. Configure **Build Command**: `npm install && npm run build`
4. Configure **Start Command**: `npm run start`
5. Inject the environment variable `GEMINI_API_KEY` under the Environment tab.

---

## 🧑‍💻 Python FastAPI Porting Guide
If you require porting the backend API route specifically to Python FastAPI:
1. Install Python packages: `pip install fastapi uvicorn google-genai pydantic pandas scikit-learn`
2. Create a `main.py` mimicking the typescript routes:
   - `POST /api/predict` -> uses pandas and scikit-learn LinearRegression to project future values.
   - `POST /api/chatbot` -> uses the official Google GenAI SDK.
3. Serve using Uvicorn: `uvicorn main:app --port 3000 --host 0.0.0.0`
