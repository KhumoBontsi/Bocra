# BOCRA Digital Platform Modernization

A high-performance, interactive, and accessible digital platform for the Botswana Communications Regulatory Authority (BOCRA), inspired by the premium "Everything App" aesthetic of Huly.io.

## 🌟 Key Features

- **Cypher AI Assistant**: A bilingual (English & Botswana Setswana) smart chatbot with:
  - 🎤 **Voice-to-Text**: Dictate your queries using speech recognition.
  - 🔊 **Read Aloud**: Listen to AI responses via speech synthesis.
  - **Topic Detection**: Real-time identification of regulatory queries (Licensing, Complaints, Spectrum, etc.).
- **Interactive User Portal**: Personal dashboard to track complaints, verify licenses (try: `LIC-2024-5521`), and manage regulatory profiles.
- **Admin Control Panel**: Advanced management system for BOCRA staff to oversee complaints, news, and system analytics.
- **Accessibility (WCAG 2.1 AA)**:
  - ♿ Dedicated accessibility panel with High Contrast, Dyslexia-friendly font, and Motion Reduction.
  - 📏 Dynamic font scaling for visually challenged users.
  - 🎹 Full keyboard navigation and screen-reader support.
- **Data Protection (DPA 2018)**: Built-in compliance with the Botswana Data Protection Act, featuring clear consent notices and secure data handling patterns.
- **Command Palette**: Global navigation and search via `Ctrl + K`.

## 🎨 Technology Stack

- **Frontend**: HTML5, Vanilla JavaScript, CSS3 (Modern features like Glassmorphism, CSS Variables, and Mesh Gradients).
- **Backend/State**: `db.js` providing a Supabase-ready architecture with a robust `localStorage` mock fallback for instant deployment.
- **Animations**: native CSS animations and Intersection Observer for scroll-revelation.

## 🚀 Getting Started

1.  Open `splash.html` in any modern web browser to view the animated brand intro.
2.  Navigate to `index.html` to explore the main landing page.
3.  Use the **Demo Credentials** on the `auth.html` page to access portal features:
    - **User**: `user@example.com` / `User@2025`
    - **Admin**: `admin@bocra.org.bw` / `Admin@2025`

## 📁 Project Structure

- `index.html`: Main landing page with service mandate and news.
- `splash.html`: Branded high-performance loading experience.
- `auth.html`: Secure login and registration portal.
- `dashboard.html`: Client-facing interactive portal.
- `admin.html`: Staff administrative dashboard.
- `styles.css`: Centralized design system and accessibility themes.
- `app.js`: Core application logic and UI orchestration.
- `chatbot.js`: Cypher AI engine and voice interaction logic.
- `db.js`: Mock database layer and authentication logic.

---
*Built for BOCRA — Regulating for a Connected Botswana.*
