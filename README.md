# ANTI / REMUDD Project

This repository contains the complete source code for the **REMUDD** project, designed for real-time monitoring of browser extensions to detect drift and potential risks.

## Repository Structure

The project is divided into three main components:

- **Frontend (`remudd/frontend`)**: A React and Vite-based responsive dashboard to view risk scores, drift history, and configuration options.
- **Backend (`remudd/backend`)**: A Flask API that handles the risk scoring (using cross-browser and permission heuristics) and drift detection mechanics.
- **Browser Extension (`remudd/browser-extension`)**: A Manifest V3 (Chrome) and V2 (Firefox) compatible real-time extension to monitor installed extensions and deliver in-browser alerts.

## Getting Started

### 1. Backend API
1. Navigate to `remudd/backend`.
2. Activate the virtual environment (e.g., `venv\Scripts\activate`).
3. Install dependencies: `pip install -r requirements.txt`.
4. Run the server: `python app.py` (The API will run on `http://127.0.0.1:5000`).

### 2. Frontend Dashboard
1. Navigate to `remudd/frontend`.
2. Install dependencies: `npm install`.
3. Start the dashboard: `npm run dev` (You can view it at `http://localhost:5173`).

### 3. Browser Extension
1. Open your browser's extension page (e.g., `chrome://extensions/`).
2. Enable **Developer mode**.
3. Click "Load unpacked" and select the `remudd/browser-extension` folder.
