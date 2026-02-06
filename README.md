# 🐋 WhaleWatch - Crypto Intelligence Platform

**WhaleWatch** is a production-grade internal tool designed for crypto analysts to track high-value transactions and for auditors to verify market intelligence.

Built with a **FastAPI (Python)** backend and a **React (Vite)** frontend, it features a custom **Risk Analysis Engine** that automatically flags suspicious market activity using sentiment heuristics.

---

## 🚀 Key Features

### 🧠 Intelligent Backend
* **Automated Risk Engine:** Analyzes justification text for FUD/FOMO keywords (e.g., *"panic", "moon", "yolo"*) and auto-assigns a risk score (`HIGH`, `MEDIUM`, `LOW`).
* **Role-Based Access Control (RBAC):**
    * **Analysts:** Can only submit and view their own transactions.
    * **Auditors:** Have "God Mode" access to verify pending alerts from any user.
* **Secure Authentication:** JWT (JSON Web Tokens) with password hashing (Bcrypt).
* **Data Integrity:** PostgreSQL with strict foreign key cascades (deleting a user wipes their logs).

### ⚡ Reactive Frontend
* **Dual-View Dashboard:** Toggle between "My Submissions" (Private) and "Global Market Feed" (Public).
* **Real-Time Feedback:** Instant risk scoring and status updates.
* **Crypto-Terminal UI:** Dark mode aesthetic built with Tailwind CSS.

---

## 🛠️ Tech Stack

### Backend
* **Framework:** FastAPI (Python 3.10+)
* **Database:** PostgreSQL (Production) / SQLite (Dev fallback)
* **ORM:** SQLModel (Pydantic + SQLAlchemy)
* **Security:** Passlib (Bcrypt), Python-Jose (JWT)

### Frontend
* **Framework:** React 18 (Vite)
* **Styling:** Tailwind CSS
* **State Management:** React Context API
* **HTTP Client:** Fetch API with JWT Interceptors

---

## 🏃‍♂️ Quick Start Guide

### Prerequisites
* Python 3.9+
* Node.js 16+
* PostgreSQL (Optional, defaults to SQLite if not configured)

### 1. Backend Setup
```bash
# Navigate to backend
cd whalewatch-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload
```
### Frontend Setup
```bash
# Navigate to frontend
cd whalewatch-frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
