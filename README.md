# HoverCharge ⚡

HoverCharge is an AI-powered EV charging platform designed to eliminate range anxiety in India. This project is a modern, responsive React landing page showcasing the problem, market size, features, financials, roadmap, and the team.

## Features
- **AI Smart Tools**: Embedded Google Gemini AI integration to answer questions, check compatibility, and plan trips.
- **Scroll Animations**: Smooth intersection observers and parallax text marquee effects.
- **Modern UI/UX**: Brutalist, high-contrast dark mode design with sleek typography.
- **Responsive**: Fully optimized for mobile, tablet, and desktop views.

## Tech Stack
- React 19
- Vite
- Vanilla CSS (Glassmorphism & CSS Variables)
- Chart.js (Financials & Market visualization)
- EmailJS (Contact form handling)
- Google Gemini API

## Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   - Copy the example environment file:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and add your Google Gemini API key:
     ```env
     VITE_GEMINI_API_KEY=your_actual_api_key_here
     ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```
   The site will be available at `http://localhost:5173`.

## Deployment (Render)

This project is configured to deploy easily as a **Static Site** on Render.

1. Connect this GitHub repository to Render.
2. Set the Build Command: `npm run build`
3. Set the Publish Directory: `dist`
4. Add the `VITE_GEMINI_API_KEY` environment variable in the Render dashboard.

---
*Built at VIT-AP University, Amaravati.*
