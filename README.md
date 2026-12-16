# Persona

**A customizable personal website builder.**

Persona is a full-stack web application that allows users to create and personalize their own websites to share their interests, experiences, and content.

## Live Web App

[**Visit Persona**](https://personawebappproject-frontend.onrender.com/)

[**Backend API Documentation**](https://personawebappproject.onrender.com/docs)

*Frontend and backend deployed using Render.*

## Running Locally

### Requirements
- Python 3.12+
- Node.js and npm
- MongoDB Atlas account or accessible MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/calebwest27/PersonaWebAppProject.git
cd PersonaWebAppProject
```

### 2. Start the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```powershell
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` directory and configure the required environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: http://localhost:5173

### Notes

Both the backend and frontend must be running simultaneously. A valid MongoDB connection is required for database functionality.

The local environment variables must be configured separately from the deployed Render environment variables. Do not commit `.env` files or expose database credentials or secret keys.

## Features

- User signup and login
- Customizable personal profiles
- Photo albums and personal stories
- Spotify playlist sharing
- Recipe and video sections
- Personalized content management

## Tech Stack

- **Frontend:** React, JavaScript, HTML, CSS, Vite
- **Backend:** Python, FastAPI
- **Database:** MongoDB
- **Deployment:** Render
- **Version Control:** Git and GitHub

## Project Status

Persona is currently under development. Additional features and improvements are being implemented as the platform evolves.

---

Developed by **Caleb West**  
[GitHub Repository](https://github.com/calebwest27/PersonaWebAppProject)
