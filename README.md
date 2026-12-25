# StudyQuiz AI — Smart Quiz Generator

A full-stack web application built with **Next.js**, **TypeScript**, and **Prisma** that turns study notes into interactive multiple-choice quizzes using an LLM API.

## Overview

Passively rereading lecture slides is one of the slowest ways to study. **StudyQuiz AI** helps students practice active recall by taking their notes/study material, sending structured prompts to an AI API, persisting the generated questions in PostgreSQL, and tracking quiz attempts with explanations.

## Features

- **AI Quiz Generation:** Generates multiple-choice questions, answer options, and explanations from study notes via an LLM API.
- **Persistent Storage:** Stores notes, generated questions, and quiz attempts in PostgreSQL using Prisma ORM.
- **Interactive Quiz UI:** Answer questions in the browser with instant feedback and explanations.
- **Type-Safe Full Stack:** End-to-end TypeScript across frontend components, server logic, and database queries.

## Tech Stack

- **Framework:** Next.js (React, TypeScript)
- **ORM & Database:** Prisma + PostgreSQL
- **AI Integration:** [OpenAI / Gemini / Groq] API
- **Validation & Styling:** [Zod / Tailwind CSS — *keep or remove what you used*]

## Architecture

```text
Browser (React UI)
   │
   ▼  HTTP / Server Actions
Next.js Backend
   ├──► LLM API (Generates structured quiz JSON)
   └──► Prisma ORM ──► PostgreSQL (Stores documents, questions & attempts)