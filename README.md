# HoverCharge ⚡

HoverCharge is an on-demand mobile EV charging and station-aware AI route planning platform built to eliminate range anxiety in India.

> **Status:** Interactive Prototype Stage — Mobile App & Fleet Operations are currently in active development.

## Highlights
- **Editorial Automotive & Energy-Tech UI**: Stone-gray (`#F5F4EF`), deep graphite (`#141619`), high-voltage volt-lime (`#C8F34B`), and amber (`#D97706`) design system with `Space Grotesk`, `Plus Jakarta Sans`, and `JetBrains Mono`.
- **Interactive EV + Mobile Van Scene (`EvChargeScene.jsx`)**: Custom animated highway/roadside simulation showing a stranded EV (14% SoC) sending an SOS pulse, a HoverCharge 50 kW DC mobile van arriving and charging (`14% → 80%` with live kW & ₹ readout), plus a toggleable **Route Reroute** mode around offline chargers.
- **Interactive Web Prototype (`HoverChargeApp.jsx`)**:
  - Real browser geolocation (`navigator.geolocation`) and global city/address search (OpenStreetMap Nominatim / optional Google Maps Geocoding).
  - Interactive Leaflet + OpenStreetMap map with user EV pin, nearby simulated mobile vans, and dynamic route waypoints that reroute when stations are toggled Available/Busy/Offline.
  - Transparent unit-economics calculator (`₹22/kWh + ₹149 dispatch`, `₹499/mo` Priority Pass) and AI Copilot (Google Gemini API with local fallback).

## Tech Stack
- React 19 + Vite
- Framer Motion + Lucide React
- Leaflet + OpenStreetMap
- Chart.js (`react-chartjs-2`)
- EmailJS + Google Gemini API

## Local Development Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup (Optional)**
   - Copy `.env.example` to `.env` if you want to configure optional keys:
     ```env
     VITE_GEMINI_API_KEY=your_gemini_api_key
     VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
     VITE_EMAILJS_SERVICE_ID=your_service_id
     VITE_EMAILJS_TEMPLATE_ID=your_template_id
     VITE_EMAILJS_PUBLIC_KEY=your_public_key
     ```

3. **Run the Development Server**
   ```bash
   npm run dev
   ```
   The site will be available at `http://localhost:5173`.

## Deployment (Render Static Site)

This repository is configured for **Render Static Site** deployment (including `public/_redirects` for SPA routing):

1. Connect `https://github.com/DHANUSH-BHEEMSETTY/hovercharge-react` to Render as a **Static Site**.
2. **Build Command:** `npm run build`
3. **Publish Directory:** `dist`
4. *(Optional)* Add `VITE_GEMINI_API_KEY` or EmailJS environment variables in the Render dashboard.

---
*Sole Founder: **Dhanush Bheemsetty** · 1st Place Winner, VLaunch Pad 2025 (IIEC · VIT-AP University, Amaravati).*
