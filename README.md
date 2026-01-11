# matgoc-voca - Modern English Vocabulary App

**matgoc-voca** is a premium, feature-rich web application designed to help users learn English vocabulary effectively. It combines accurate dictionary data with natural text-to-speech (TTS) and smart spaced repetition flashcards.

![Project Banner](/og-image.png)

🔗 **Live Demo:** [https://eng-vocabulary-six.vercel.app/](https://eng-vocabulary-six.vercel.app/)

## ✨ Key Features

- **Smart Dictionary Lookup**: Instantly fetch definitions, phonetics (UK/US IPA), and examples.
- **Vietnamese Pronunciation Guide**: Integrated with **Google Gemini AI** to generate approximate Vietnamese pronunciation for easier learning.
- **Natural Text-to-Speech (TTS)**:
  - **Browser TTS** (Free, Unlimited) - Optimized with "Aaron" voice by default.
  - **ElevenLabs & Murf AI** integration for ultra-realistic AI voices (bring your own key).
- **Role Play Speaking Practice**: Interactive AI-powered conversations to practice English speaking:
  - Choose CEFR level (A1–C2) or IELTS target band (4.0–9.0)
  - Various scenarios: ordering food, job interviews, hotel check-in, etc.
  - Real-time assessment with feedback on grammar, vocabulary, and coherence
  - Suggestion chips to help when you're stuck
  - Improved answer examples one level higher with explanations
- **Spaced Repetition Flashcards**: Review words using the scientific SM-2 algorithm to maximize retention.
- **Personal Vocabulary List**: Save words to "My Words" and manage your learning progress.
- **PWA Support**: Installable as a native app on **Android** and **iOS** for offline-first capabilities.
- **Premium UI**: Sleek dark mode interface with violet/fuchsia aesthetics and smooth animations.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks & Context
- **Database**: IndexedDB (Local-first architecture)
- **Data Source**: Free Dictionary API
- **AI Integration**: Google Gemini (for pronunciation generation)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/trudyan141/eng-vocabulary.git
    cd eng-vocabulary
    ```

2.  Install dependencies:

    ```bash
    npm install
    ```

3.  Run the development server:

    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) to view the app.

## 📱 Mobile Installation (PWA)

**Android:**

1.  Open the site in Google Chrome.
2.  Go to **Settings** > **App Installation** inside the app.
3.  Click **"Install App"**.

**iOS:**

1.  Open the site in Safari.
2.  Tap the **Share** button.
3.  Scroll down and select **"Add to Home Screen"**.

## ⚙️ Configuration

No server-side environment variables are required for basic functionality.
API Keys (ElevenLabs, Murf AI, Gemini) are securely stored in your browser's local storage via the **Settings** page.

## © Copyright

© 2025 **trudyan141**. All rights reserved.
