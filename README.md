# TruthLens AI

TruthLens AI is a Fake News Detection application that uses a hybrid approach combining Machine Learning (Random Forest) and a Large Language Model (Groq) to analyze articles and predict their authenticity.

## Project Structure

- `backend/`: A FastAPI backend that handles ML prediction, Groq LLM integration, and stores prediction history in an SQLite database.
- `frontend/`: A React + Vite frontend built with Tailwind CSS, Framer Motion, and Recharts for an interactive and modern user interface.

## Tech Stack

**Backend:**
- FastAPI
- Scikit-learn (Machine Learning)
- Groq API (LLM Analysis)
- SQLAlchemy (SQLite Database)
- NLTK & Pandas

**Frontend:**
- React
- Vite
- Tailwind CSS
- Framer Motion
- Recharts

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js (v16+ recommended)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up your `.env` file with necessary API keys (e.g., `GROQ_API_KEY`).
5. Run the backend server:
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will run on the port provided by Vite (usually `http://localhost:5173`).

## Features
- **Hybrid Analysis**: Combines ML predictions with LLM contextual reasoning.
- **Detailed Insights**: View confidence scores, processing times, and LLM-generated explanations.
- **History Tracking**: Saves previous predictions and results for easy review.
