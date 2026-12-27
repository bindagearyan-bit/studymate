# StudyMate AI

**Learn Smarter. Remember Longer.**

StudyMate AI is a personal AI study coach designed with a warm, pastel-and-clay visual language to make uploading notes, flipping 3D flashcards, exploring educational memes in MemeMind, and taking quizzes engaging and memorable.

---

## Project Overview

StudyMate AI turns PDFs, DOCX files, TXT documents, and pasted study notes into structured, interactive flashcards powered by Google's Gemini API, paired with spaced-repetition scheduling, humorous visual memory hooks (MemeMind), interactive quizzes, and learning analytics across both Web (React) and Mobile (Flutter).

---

## Core Features

- **AI Flashcard Generator:** Upload PDF, DOCX, TXT, or paste notes to generate structured flashcards (question, answer, simple explanation, example, topic, difficulty).
- **Interactive 3D Flashcards & Smart Revision:** 3D perspective flip cards with SM-2 spaced-repetition ratings (`Again`, `Hard`, `Good`, `Easy`).
- **MemeMind:** Pairs difficult study concepts with licensed humorous educational visuals, captions, and concept explanations.
- **Quiz Arena:** Topic-based quizzes with instant feedback, scoring, and XP rewards.
- **Learning Analytics:** Tracks mastered cards, pending revisions, 7-day study activity, retention curves, strong/weak topics, and streaks.

---

## Technology Stack

- **Web Frontend:** React, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts
- **Mobile App:** Flutter, Dart, Riverpod
- **Backend API:** Python, FastAPI, Gemini API, PyMuPDF, python-docx
- **Database & Auth:** Supabase PostgreSQL (with Row Level Security) & Supabase Auth
- **Deployment (Planned):** Vercel (Frontend), Render (Backend), Supabase (Database & Auth)

---

## Project Directory Structure

```text
studymate/
├── .env.example
├── .gitignore
├── README.md
├── assets/                    # Supporting visual assets
├── docs/
│   ├── design-system/         # StudyMate AI design tokens & typography
│   ├── desktop-screens/       # 7 Stitch desktop UI screens (1280px)
│   ├── mobile-screens/        # 7 Stitch mobile UI screens (390px)
│   └── implementation-handoff/# Implementation handoff & QA audit
├── frontend/                  # React + Vite web application (planned)
├── backend/                   # Python + FastAPI backend service (planned)
└── mobile/                    # Flutter mobile application (planned)
```

---

## Environment Configuration

Copy `.env.example` to `.env` (or configure per service) and provide your own credentials:

```bash
cp .env.example .env
```

See `.env.example` for the required Frontend (`VITE_*`) and Backend (`GEMINI_API_KEY`, `SUPABASE_*`, `ALLOWED_ORIGINS`) variables. Never commit `.env` files.

---

## Development Setup (Planned)

1. **Supabase:** Create a project, run the PostgreSQL schema & RLS migrations, and obtain `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Backend (`backend/`):** Create a Python virtual environment, install FastAPI dependencies, configure `.env`, and run `uvicorn app.main:app --reload`.
3. **Frontend (`frontend/`):** Install Node dependencies (`npm install`), configure `.env`, and run `npm run dev`.
4. **Mobile (`mobile/`):** Configure Flutter environment variables and run `flutter run`.

---

## Current Development Status

### Completed
- Stitch UI/UX designs for all 14 screens (7 desktop + 7 mobile).
- StudyMate AI Design System & Implementation Handoff QA Audit.
- Independent Git repository setup, project structure, `.gitignore`, `.env.example`, and `README.md`.

### Planned (In Roadmap)
- Supabase PostgreSQL schema & Row Level Security setup.
- FastAPI backend, file extraction, Gemini flashcard pipeline, and MemeMind service.
- React web application implementation.
- Flutter mobile application implementation.
- Integration testing and cloud deployment.
