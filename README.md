OptiPrice — Risk-Aware Multi-Derivative Pricing Platform

A full-stack financial analytics platform for pricing and analyzing derivatives using quantitative models, Monte Carlo simulations, and real-time market data, enhanced with an ML-based price predictor.

📌 Overview

OptiPrice is designed to simulate and analyze financial derivatives including:

Futures
Swaps
Credit Default Swaps (CDS)
Options (Monte Carlo-based pricing)

It combines:

⚡ Real-time market data
🧠 Machine learning predictions
📊 Interactive dashboards
🔌 WebSocket-based live updates
🧠 Key Features
🔹 Real-Time Market Data
Live price updates for:
AAPL
MSFT
GOOGL
TSLA
WebSocket-based streaming
Market health monitoring (connection status)
🔹 Derivative Pricing Engine
Futures Pricing
Interest Rate Swaps
CDS Module
Monte Carlo Simulation Engine
🔹 ML Price Predictor
Instant inference (O(1) prediction)
Integrated into UI
Supports user input for custom predictions
🔹 Interactive Dashboard
Charts (Bar charts, Payoff graphs)
Real-time updates
Clean UI with modular components
🏗️ Tech Stack
🔹 Backend
FastAPI
WebSockets
NumPy
Custom pricing engines
🔹 Frontend
React (Vite)
Tailwind CSS
Recharts (for graphs)
🔹 Others
Python (ML + simulation)
REST APIs
Async processing
📁 Project Structure
OptiPrice/
│
├── backend/
│   ├── pricing/
│   ├── simulation/
│   ├── risk/
│   ├── ml/
│   ├── models/
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── App.jsx
│
├── docker-compose.yml
└── README.md
⚙️ Getting Started
1️⃣ Clone the repo
git clone https://github.com/PulkitSingh09/OptiPrice.git
cd OptiPrice
2️⃣ Setup Backend
cd backend
python -m venv .venv
source .venv/bin/activate  # or Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
3️⃣ Setup Frontend
cd frontend
npm install
npm run dev
4️⃣ Open App

Frontend:

http://localhost:5173

Backend Docs:

http://localhost:8000/docs
🔐 Default Login
Username: admin
Password: password123
📊 Features Walkthrough
📈 Dashboard
Market status indicator
Real-time stock feed
Visual analytics
🤖 ML Predictor
Input features → get instant prediction
Lightweight + fast inference
📉 Payoff Charts
Visualize profit/loss scenarios
Supports multiple derivatives
🧪 Future Improvements
🔗 Live market APIs (Yahoo Finance / Finnhub)
📊 Advanced Greeks (Delta, Gamma, Vega)
🧠 Deep Learning models
🐳 Full Docker deployment
🔐 Production-grade authentication
